import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { PaginatedResponse, PaginationMeta } from '../common/dto/pagination.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(private prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto) {
    this.logger.log(`Creating product: ${createProductDto.name} for store: ${createProductDto.storeId}`);

    const store = await this.prisma.store.findFirst({
      where: { id: createProductDto.storeId, deletedAt: null },
    });

    if (!store) {
      this.logger.warn(`Store not found: ${createProductDto.storeId}`);
      throw new NotFoundException(`Store with ID ${createProductDto.storeId} not found`);
    }

    const product = await this.prisma.product.create({
      data: {
        ...createProductDto,
        createdBy: 'user',
      },
      include: {
        store: true,
      },
    });

    this.logger.log(`Successfully created product with ID: ${product.id} in store: ${store.name}`);
    return product;
  }

  async findAll(query: QueryProductsDto): Promise<PaginatedResponse<any>> {
    const {
      page = 1,
      limit = 10,
      search,
      category,
      minPrice,
      maxPrice,
      minStock,
      maxStock,
      storeId,
    } = query;
    const skip = (page - 1) * limit;

    this.logger.debug(
      `Fetching products - page: ${page}, limit: ${limit}, ` +
      `filters: {search: ${search || 'none'}, category: ${category || 'all'}, ` +
      `storeId: ${storeId || 'all'}, priceRange: ${minPrice || 0}-${maxPrice || '∞'}, ` +
      `stockRange: ${minStock || 0}-${maxStock || '∞'}}`
    );

    const where: any = {
      deletedAt: null,
    };

    if (search) {
      where.name = {
        contains: search,
        mode: 'insensitive',
      };
    }

    if (category) {
      where.category = category;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) {
        where.price.gte = minPrice;
      }
      if (maxPrice !== undefined) {
        where.price.lte = maxPrice;
      }
    }

    if (minStock !== undefined || maxStock !== undefined) {
      where.quantity = {};
      if (minStock !== undefined) {
        where.quantity.gte = minStock;
      }
      if (maxStock !== undefined) {
        where.quantity.lte = maxStock;
      }
    }

    if (storeId) {
      where.storeId = storeId;
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          store: {
            select: {
              id: true,
              name: true,
              location: true,
              deletedAt: true,
            },
          },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    this.logger.log(`Found ${products.length} products out of ${total} total`);

    const totalPages = Math.ceil(total / limit);
    const meta: PaginationMeta = {
      currentPage: page,
      itemsPerPage: limit,
      totalItems: total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    };

    // Filter out soft-deleted stores
    const productsWithStores = products.map(product => ({
      ...product,
      store: product.store?.deletedAt ? null : product.store,
    }));

    return { data: productsWithStores, meta };
  }

  async findOne(id: string) {
    this.logger.debug(`Fetching product with ID: ${id}`);

    const product = await this.prisma.product.findFirst({
      where: { id, deletedAt: null },
      include: {
        store: true,
      },
    });

    if (!product) {
      this.logger.warn(`Product not found: ${id}`);
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    this.logger.log(`Found product: ${product.name} (${product.category}) in store: ${product.store.name}`);
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    this.logger.log(`Updating product: ${id}`);
    await this.findOne(id);

    if (updateProductDto.storeId) {
      const store = await this.prisma.store.findFirst({
        where: { id: updateProductDto.storeId, deletedAt: null },
      });

      if (!store) {
        this.logger.warn(`Store not found: ${updateProductDto.storeId}`);
        throw new NotFoundException(`Store with ID ${updateProductDto.storeId} not found`);
      }
    }

    const updatedProduct = await this.prisma.product.update({
      where: { id },
      data: {
        ...updateProductDto,
        updatedBy: 'user',
      },
      include: {
        store: true,
      },
    });

    this.logger.log(`Successfully updated product: ${updatedProduct.name}`);
    return updatedProduct;
  }

  async remove(id: string) {
    this.logger.log(`Soft deleting product: ${id}`);
    const product = await this.findOne(id);

    const result = await this.prisma.product.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedBy: 'user',
      },
    });

    this.logger.log(`Successfully soft deleted product: ${product.name}`);
    return result;
  }

  async getAnalytics() {
    this.logger.log('Starting product analytics calculation');
    const startTime = Date.now();

    this.logger.debug('Executing parallel database queries for analytics');

    // Execute all queries in parallel for better performance
    const [
      totalStats,
      totalValueResult,
      categoryStats,
      storeStats,
      lowStockProducts,
    ] = await Promise.all([
      // Get total products count
      this.prisma.product.aggregate({
        where: { deletedAt: null },
        _count: true,
      }),

      // Calculate total inventory value using raw SQL
      this.prisma.$queryRaw<Array<{ total: number }>>(
        Prisma.sql`
          SELECT COALESCE(SUM(price * quantity), 0)::float as total
          FROM products
          WHERE "deletedAt" IS NULL
        `
      ),

      // Get category statistics with raw SQL for accurate aggregations
      this.prisma.$queryRaw<Array<{
        category: string;
        count: number;
        totalValue: number;
        averagePrice: number;
        totalQuantity: number;
      }>>(
        Prisma.sql`
          SELECT
            category,
            COUNT(*)::int as count,
            COALESCE(SUM(price * quantity), 0)::float as "totalValue",
            COALESCE(AVG(price * quantity), 0)::float as "averagePrice",
            COALESCE(SUM(quantity), 0)::int as "totalQuantity"
          FROM products
          WHERE "deletedAt" IS NULL
          GROUP BY category
        `
      ),

      // Get store distribution with raw SQL
      this.prisma.$queryRaw<Array<{
        storeId: string;
        storeName: string;
        productCount: number;
        totalValue: number;
      }>>(
        Prisma.sql`
          SELECT
            s.id as "storeId",
            s.name as "storeName",
            COUNT(p.id)::int as "productCount",
            COALESCE(SUM(p.price * p.quantity), 0)::float as "totalValue"
          FROM stores s
          LEFT JOIN products p ON p."storeId" = s.id AND p."deletedAt" IS NULL
          WHERE s."deletedAt" IS NULL
          GROUP BY s.id, s.name
          HAVING COUNT(p.id) > 0
        `
      ),

      // Get low stock products (quantity < 10), sorted by quantity ascending, limit 10
      this.prisma.product.findMany({
        where: {
          deletedAt: null,
          quantity: {
            lt: 10,
          },
        },
        orderBy: {
          quantity: 'asc',
        },
        take: 10,
        include: {
          store: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
    ]);

    // Transform category stats into the expected format
    const categoryStatsMap = {};
    categoryStats.forEach((stat) => {
      categoryStatsMap[stat.category] = {
        count: stat.count,
        totalValue: stat.totalValue,
        averagePrice: stat.averagePrice,
        totalQuantity: stat.totalQuantity,
      };
    });

    // Transform store distribution into the expected format
    const storeDistributionMap = {};
    storeStats.forEach((stat) => {
      storeDistributionMap[stat.storeName] = {
        storeId: stat.storeId,
        productCount: stat.productCount,
        totalValue: stat.totalValue,
      };
    });

    const duration = Date.now() - startTime;
    const totalProducts = totalStats._count || 0;
    const totalInventoryValue = totalValueResult[0]?.total || 0;

    this.logger.log(
      `Analytics calculation completed in ${duration}ms - ` +
      `Total products: ${totalProducts}, ` +
      `Total value: $${totalInventoryValue.toFixed(2)}, ` +
      `Categories: ${Object.keys(categoryStatsMap).length}, ` +
      `Stores: ${Object.keys(storeDistributionMap).length}, ` +
      `Low stock items: ${lowStockProducts.length}`
    );

    return {
      totalProducts,
      totalInventoryValue,
      categoryStats: categoryStatsMap,
      storeDistribution: storeDistributionMap,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
    };
  }
}

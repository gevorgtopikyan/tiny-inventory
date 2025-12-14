import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { QueryStoresDto } from './dto/query-stores.dto';
import { PaginatedResponse, PaginationMeta } from '../common/dto/pagination.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class StoresService {
  private readonly logger = new Logger(StoresService.name);

  constructor(private prisma: PrismaService) {}

  async create(createStoreDto: CreateStoreDto) {
    this.logger.log(`Creating store: ${createStoreDto.name} at location: ${createStoreDto.location}`);

    const store = await this.prisma.store.create({
      data: {
        ...createStoreDto,
        createdBy: 'user',
      },
    });

    this.logger.log(`Successfully created store with ID: ${store.id}`);
    return store;
  }

  async findAll(query: QueryStoresDto): Promise<PaginatedResponse<any>> {
    const { page = 1, limit = 10, search, location } = query;
    const skip = (page - 1) * limit;

    this.logger.debug(`Fetching stores - page: ${page}, limit: ${limit}, search: ${search || 'none'}, location: ${location || 'none'}`);

    const where: any = {
      deletedAt: null,
    };

    if (search) {
      where.name = {
        contains: search,
        mode: 'insensitive',
      };
    }

    if (location) {
      where.location = {
        contains: location,
        mode: 'insensitive',
      };
    }

    const [stores, total] = await Promise.all([
      this.prisma.store.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { products: { where: { deletedAt: null } } },
          },
        },
      }),
      this.prisma.store.count({ where }),
    ]);

    this.logger.log(`Found ${stores.length} stores out of ${total} total`);

    const totalPages = Math.ceil(total / limit);
    const meta: PaginationMeta = {
      currentPage: page,
      itemsPerPage: limit,
      totalItems: total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    };

    return { data: stores, meta };
  }

  async findOne(id: string) {
    this.logger.debug(`Fetching store with ID: ${id}`);

    const store = await this.prisma.store.findFirst({
      where: { id, deletedAt: null },
      include: {
        products: {
          where: { deletedAt: null },
        },
        _count: {
          select: { products: { where: { deletedAt: null } } },
        },
      },
    });

    if (!store) {
      this.logger.warn(`Store not found: ${id}`);
      throw new NotFoundException(`Store with ID ${id} not found`);
    }

    this.logger.log(`Found store: ${store.name} with ${store._count.products} products`);
    return store;
  }

  async update(id: string, updateStoreDto: UpdateStoreDto) {
    this.logger.log(`Updating store ${id}`);
    await this.findOne(id);

    const updatedStore = await this.prisma.store.update({
      where: { id },
      data: {
        ...updateStoreDto,
        updatedBy: 'user',
      },
    });

    this.logger.log(`Successfully updated store: ${updatedStore.name}`);
    return updatedStore;
  }

  async remove(id: string) {
    this.logger.log(`Soft deleting store: ${id}`);
    const store = await this.findOne(id);

    const result = await this.prisma.store.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedBy: 'user',
      },
    });

    this.logger.log(`Successfully soft deleted store: ${store.name}`);
    return result;
  }

  async getInventorySummary(id: string) {
    this.logger.log(`Starting inventory summary calculation for store: ${id}`);
    const startTime = Date.now();

    await this.findOne(id);

    this.logger.debug(`Executing parallel database queries for inventory summary`);

    // Execute all queries in parallel for better performance
    const [
      totalStats,
      totalValueResult,
      categoryStats,
      lowStockProducts,
      mostValuableProducts,
    ] = await Promise.all([
      // Get total products count
      this.prisma.product.aggregate({
        where: {
          storeId: id,
          deletedAt: null,
        },
        _count: true,
      }),

      // Calculate total inventory value using raw SQL for accuracy
      this.prisma.$queryRaw<Array<{ total: number }>>(
        Prisma.sql`
          SELECT COALESCE(SUM(price * quantity), 0)::float as total
          FROM products
          WHERE "storeId" = ${id}
            AND "deletedAt" IS NULL
        `
      ),

      // Fetch category totals with raw SQL for accurate price * quantity calculation
      this.prisma.$queryRaw<Array<{
        category: string;
        count: number;
        totalValue: number;
        totalQuantity: number;
      }>>(
        Prisma.sql`
          SELECT
            category,
            COUNT(*)::int as count,
            COALESCE(SUM(price * quantity), 0)::float as "totalValue",
            COALESCE(SUM(quantity), 0)::int as "totalQuantity"
          FROM products
          WHERE "storeId" = ${id}
            AND "deletedAt" IS NULL
          GROUP BY category
        `
      ),

      // Get low stock products (quantity < 10), sorted by quantity ascending, limit 5
      this.prisma.product.findMany({
        where: {
          storeId: id,
          deletedAt: null,
          quantity: {
            lt: 10,
          },
        },
        orderBy: {
          quantity: 'asc',
        },
        take: 5,
      }),

      // Get most valuable products using raw SQL for sorting by computed value
      this.prisma.$queryRaw<Array<any>>(
        Prisma.sql`
          SELECT
            id,
            name,
            category,
            price::float as price,
            quantity,
            "storeId",
            "createdAt",
            "updatedAt",
            "createdBy",
            "updatedBy",
            "deletedAt",
            "deletedBy",
            (price * quantity)::float as "totalValue"
          FROM products
          WHERE "storeId" = ${id}
            AND "deletedAt" IS NULL
          ORDER BY (price * quantity) DESC
          LIMIT 5
        `
      ),
    ]);

    // Transform category breakdown into the expected format
    const categoryBreakdownMap = {};
    categoryStats.forEach((stat) => {
      categoryBreakdownMap[stat.category] = {
        count: stat.count,
        totalValue: stat.totalValue,
        totalQuantity: stat.totalQuantity,
      };
    });

    const duration = Date.now() - startTime;
    this.logger.log(
      `Inventory summary completed for store ${id} in ${duration}ms - ` +
      `Total products: ${totalStats._count || 0}, ` +
      `Total value: $${totalValueResult[0]?.total || 0}, ` +
      `Categories: ${Object.keys(categoryBreakdownMap).length}, ` +
      `Low stock items: ${lowStockProducts.length}`
    );

    return {
      storeId: id,
      totalProducts: totalStats._count || 0,
      totalInventoryValue: totalValueResult[0]?.total || 0,
      categoryBreakdown: categoryBreakdownMap,
      lowStockProducts,
      mostValuableProducts,
    };
  }
}

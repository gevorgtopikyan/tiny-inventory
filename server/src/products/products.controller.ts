import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Logger } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  private readonly logger = new Logger(ProductsController.name);

  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new product' })
  @ApiResponse({ status: 201, description: 'Product created successfully' })
  @ApiResponse({ status: 404, description: 'Store not found' })
  create(@Body() createProductDto: CreateProductDto) {
    this.logger.log(`Creating product: ${createProductDto.name} for store: ${createProductDto.storeId}`);
    return this.productsService.create(createProductDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all products with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'List of products' })
  findAll(@Query() query: QueryProductsDto) {
    this.logger.log(`Fetching products with filters: ${JSON.stringify(query)}`);
    return this.productsService.findAll(query);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get product analytics (non-trivial operation)' })
  @ApiResponse({ status: 200, description: 'Product analytics' })
  getAnalytics() {
    this.logger.log('Fetching product analytics');
    return this.productsService.getAnalytics();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a product by ID' })
  @ApiResponse({ status: 200, description: 'Product details' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  findOne(@Param('id') id: string) {
    this.logger.log(`Fetching product by ID: ${id}`);
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a product' })
  @ApiResponse({ status: 200, description: 'Product updated successfully' })
  @ApiResponse({ status: 404, description: 'Product or Store not found' })
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    this.logger.log(`Updating product ${id} with data: ${JSON.stringify(updateProductDto)}`);
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a product (soft delete)' })
  @ApiResponse({ status: 204, description: 'Product deleted successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  remove(@Param('id') id: string) {
    this.logger.log(`Soft deleting product: ${id}`);
    return this.productsService.remove(id);
  }
}

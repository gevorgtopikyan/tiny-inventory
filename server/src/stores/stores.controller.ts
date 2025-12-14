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
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { QueryStoresDto } from './dto/query-stores.dto';

@ApiTags('stores')
@Controller('stores')
export class StoresController {
  private readonly logger = new Logger(StoresController.name);

  constructor(private readonly storesService: StoresService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new store' })
  @ApiResponse({ status: 201, description: 'Store created successfully' })
  create(@Body() createStoreDto: CreateStoreDto) {
    this.logger.log(`Creating store: ${createStoreDto.name}`);
    return this.storesService.create(createStoreDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all stores with pagination' })
  @ApiResponse({ status: 200, description: 'List of stores' })
  findAll(@Query() query: QueryStoresDto) {
    this.logger.log(`Fetching stores with filters: ${JSON.stringify(query)}`);
    return this.storesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a store by ID' })
  @ApiResponse({ status: 200, description: 'Store details' })
  @ApiResponse({ status: 404, description: 'Store not found' })
  findOne(@Param('id') id: string) {
    this.logger.log(`Fetching store by ID: ${id}`);
    return this.storesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a store' })
  @ApiResponse({ status: 200, description: 'Store updated successfully' })
  @ApiResponse({ status: 404, description: 'Store not found' })
  update(@Param('id') id: string, @Body() updateStoreDto: UpdateStoreDto) {
    this.logger.log(`Updating store ${id} with data: ${JSON.stringify(updateStoreDto)}`);
    return this.storesService.update(id, updateStoreDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a store (soft delete)' })
  @ApiResponse({ status: 204, description: 'Store deleted successfully' })
  @ApiResponse({ status: 404, description: 'Store not found' })
  remove(@Param('id') id: string) {
    this.logger.log(`Soft deleting store: ${id}`);
    return this.storesService.remove(id);
  }

  @Get(':id/inventory-summary')
  @ApiOperation({ summary: 'Get inventory summary for a store (non-trivial operation)' })
  @ApiResponse({ status: 200, description: 'Inventory summary' })
  @ApiResponse({ status: 404, description: 'Store not found' })
  getInventorySummary(@Param('id') id: string) {
    this.logger.log(`Fetching inventory summary for store: ${id}`);
    return this.storesService.getInventorySummary(id);
  }
}

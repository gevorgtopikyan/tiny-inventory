import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { Category } from '@prisma/client';

describe('ProductsService', () => {
  let service: ProductsService;
  let prisma: PrismaService;

  const mockPrismaService = {
    product: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    store: {
      findFirst: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new product', async () => {
      const createProductDto = {
        name: 'Test Product',
        category: Category.ELECTRONICS,
        price: 99.99,
        quantity: 10,
        storeId: '1',
      };

      const mockStore = { id: '1', name: 'Test Store' };
      const expectedProduct = {
        id: '1',
        ...createProductDto,
        store: mockStore,
        createdBy: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.store.findFirst.mockResolvedValue(mockStore);
      mockPrismaService.product.create.mockResolvedValue(expectedProduct);

      const result = await service.create(createProductDto);

      expect(result).toEqual(expectedProduct);
      expect(mockPrismaService.store.findFirst).toHaveBeenCalled();
      expect(mockPrismaService.product.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if store not found', async () => {
      const createProductDto = {
        name: 'Test Product',
        category: Category.ELECTRONICS,
        price: 99.99,
        quantity: 10,
        storeId: 'non-existent',
      };

      mockPrismaService.store.findFirst.mockResolvedValue(null);

      await expect(service.create(createProductDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findOne', () => {
    it('should return a product by id', async () => {
      const productId = '1';
      const expectedProduct = {
        id: productId,
        name: 'Test Product',
        category: Category.ELECTRONICS,
        price: 99.99,
        quantity: 10,
        store: { id: '1', name: 'Test Store' },
      };

      mockPrismaService.product.findFirst.mockResolvedValue(expectedProduct);

      const result = await service.findOne(productId);

      expect(result).toEqual(expectedProduct);
    });

    it('should throw NotFoundException if product not found', async () => {
      const productId = 'non-existent';

      mockPrismaService.product.findFirst.mockResolvedValue(null);

      await expect(service.findOne(productId)).rejects.toThrow(NotFoundException);
    });
  });
});

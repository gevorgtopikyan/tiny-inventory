import { Test, TestingModule } from '@nestjs/testing';
import { StoresService } from './stores.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('StoresService', () => {
  let service: StoresService;
  let prisma: PrismaService;

  const mockPrismaService = {
    store: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    product: {
      findMany: jest.fn(),
      aggregate: jest.fn(),
    },
    $queryRaw: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StoresService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<StoresService>(StoresService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new store', async () => {
      const createStoreDto = {
        name: 'Test Store',
        location: 'Test Location',
      };

      const expectedStore = {
        id: '1',
        ...createStoreDto,
        createdBy: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
        updatedBy: null,
        deletedAt: null,
        deletedBy: null,
      };

      mockPrismaService.store.create.mockResolvedValue(expectedStore);

      const result = await service.create(createStoreDto);

      expect(result).toEqual(expectedStore);
      expect(mockPrismaService.store.create).toHaveBeenCalledWith({
        data: {
          ...createStoreDto,
          createdBy: 'user',
        },
      });
    });
  });

  describe('findOne', () => {
    it('should return a store by id', async () => {
      const storeId = '1';
      const expectedStore = {
        id: storeId,
        name: 'Test Store',
        location: 'Test Location',
        products: [],
        _count: { products: 0 },
      };

      mockPrismaService.store.findFirst.mockResolvedValue(expectedStore);

      const result = await service.findOne(storeId);

      expect(result).toEqual(expectedStore);
      expect(mockPrismaService.store.findFirst).toHaveBeenCalledWith({
        where: { id: storeId, deletedAt: null },
        include: {
          products: { where: { deletedAt: null } },
          _count: { select: { products: { where: { deletedAt: null } } } },
        },
      });
    });

    it('should throw NotFoundException if store not found', async () => {
      const storeId = 'non-existent';

      mockPrismaService.store.findFirst.mockResolvedValue(null);

      await expect(service.findOne(storeId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return paginated stores', async () => {
      const query = { page: 1, limit: 10 };
      const stores = [
        {
          id: '1',
          name: 'Store 1',
          location: 'Location 1',
          _count: { products: 5 },
        },
        {
          id: '2',
          name: 'Store 2',
          location: 'Location 2',
          _count: { products: 10 },
        },
      ];
      const total = 2;

      mockPrismaService.store.findMany.mockResolvedValue(stores);
      mockPrismaService.store.count.mockResolvedValue(total);

      const result = await service.findAll(query);

      expect(result.data).toEqual(stores);
      expect(result.meta.totalItems).toBe(total);
      expect(result.meta.currentPage).toBe(1);
      expect(result.meta.totalPages).toBe(1);
    });

    it('should apply search filter', async () => {
      const query = { page: 1, limit: 10, search: 'Test' };

      mockPrismaService.store.findMany.mockResolvedValue([]);
      mockPrismaService.store.count.mockResolvedValue(0);

      await service.findAll(query);

      expect(mockPrismaService.store.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            name: { contains: 'Test', mode: 'insensitive' },
          }),
        }),
      );
    });
  });

  describe('update', () => {
    it('should update a store', async () => {
      const storeId = '1';
      const updateDto = { name: 'Updated Store' };
      const existingStore = {
        id: storeId,
        name: 'Old Store',
        location: 'Location',
        products: [],
        _count: { products: 0 },
      };
      const updatedStore = {
        ...existingStore,
        ...updateDto,
        updatedBy: 'user',
      };

      mockPrismaService.store.findFirst.mockResolvedValue(existingStore);
      mockPrismaService.store.update.mockResolvedValue(updatedStore);

      const result = await service.update(storeId, updateDto);

      expect(result.name).toBe('Updated Store');
      expect(mockPrismaService.store.update).toHaveBeenCalledWith({
        where: { id: storeId },
        data: {
          ...updateDto,
          updatedBy: 'user',
        },
      });
    });
  });

  describe('remove', () => {
    it('should soft delete a store', async () => {
      const storeId = '1';
      const store = {
        id: storeId,
        name: 'Test Store',
        location: 'Test Location',
        products: [],
        _count: { products: 0 },
      };

      const deletedStore = {
        ...store,
        deletedAt: new Date(),
        deletedBy: 'user',
      };

      mockPrismaService.store.findFirst.mockResolvedValue(store);
      mockPrismaService.store.update.mockResolvedValue(deletedStore);

      const result = await service.remove(storeId);

      expect(result.deletedAt).toBeDefined();
      expect(result.deletedBy).toBe('user');
      expect(mockPrismaService.store.update).toHaveBeenCalled();
    });
  });

  describe('getInventorySummary', () => {
    it('should return inventory summary with aggregated data', async () => {
      const storeId = '1';
      const store = {
        id: storeId,
        name: 'Test Store',
        location: 'Test Location',
        products: [],
        _count: { products: 6 },
      };

      // Mock findOne
      mockPrismaService.store.findFirst.mockResolvedValue(store);

      // Mock aggregate for total products count
      mockPrismaService.product.aggregate.mockResolvedValue({
        _count: 6,
      });

      // Mock $queryRaw calls
      mockPrismaService.$queryRaw
        // First call: total inventory value
        .mockResolvedValueOnce([{ total: 12471.17 }])
        // Second call: category stats
        .mockResolvedValueOnce([
          {
            category: 'BOOKS',
            count: 3,
            totalValue: 4073.33,
            totalQuantity: 167,
          },
          {
            category: 'FURNITURE',
            count: 2,
            totalValue: 5399.84,
            totalQuantity: 16,
          },
          {
            category: 'FOOD',
            count: 1,
            totalValue: 2998.0,
            totalQuantity: 200,
          },
        ])
        // Third call: most valuable products
        .mockResolvedValueOnce([
          {
            id: '1',
            name: 'Office Desk',
            category: 'FURNITURE',
            price: 299.99,
            quantity: 10,
            totalValue: 2999.9,
          },
        ]);

      // Mock findMany for low stock products
      mockPrismaService.product.findMany.mockResolvedValue([
        {
          id: '2',
          name: 'Programming Guide',
          category: 'BOOKS',
          price: 49.99,
          quantity: 2,
        },
      ]);

      const result = await service.getInventorySummary(storeId);

      expect(result.storeId).toBe(storeId);
      expect(result.totalProducts).toBe(6);
      expect(result.totalInventoryValue).toBe(12471.17);
      expect(Object.keys(result.categoryBreakdown)).toHaveLength(3);
      expect((result.categoryBreakdown as any).BOOKS.count).toBe(3);
      expect(result.lowStockProducts).toHaveLength(1);
      expect(result.mostValuableProducts).toHaveLength(1);

      // Verify all mocks were called
      expect(mockPrismaService.store.findFirst).toHaveBeenCalled();
      expect(mockPrismaService.product.aggregate).toHaveBeenCalled();
      expect(mockPrismaService.$queryRaw).toHaveBeenCalledTimes(3);
      expect(mockPrismaService.product.findMany).toHaveBeenCalled();
    });

    it('should throw NotFoundException if store not found', async () => {
      const storeId = 'non-existent';

      mockPrismaService.store.findFirst.mockResolvedValue(null);

      await expect(service.getInventorySummary(storeId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});

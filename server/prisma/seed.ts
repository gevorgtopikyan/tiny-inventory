import { PrismaClient, Category, Prisma } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting seed...');

  // Use upsert for idempotent seeding (safe for production)
  // Stores are identified by unique name
  const store1 = await prisma.store.upsert({
    where: { name: 'Downtown Electronics Hub' } as Prisma.StoreWhereUniqueInput,
    update: {},
    create: {
      name: 'Downtown Electronics Hub',
      location: 'New York, NY',
      createdBy: 'system',
    },
  });

  const store2 = await prisma.store.upsert({
    where: { name: 'Fashion Central' } as Prisma.StoreWhereUniqueInput,
    update: {},
    create: {
      name: 'Fashion Central',
      location: 'Los Angeles, CA',
      createdBy: 'system',
    },
  });

  const store3 = await prisma.store.upsert({
    where: { name: 'Sports & More' } as Prisma.StoreWhereUniqueInput,
    update: {},
    create: {
      name: 'Sports & More',
      location: 'Chicago, IL',
      createdBy: 'system',
    },
  });

  const store4 = await prisma.store.upsert({
    where: { name: 'Book Haven' } as Prisma.StoreWhereUniqueInput,
    update: {},
    create: {
      name: 'Book Haven',
      location: 'Boston, MA',
      createdBy: 'system',
    },
  });

  // Create products for Store 1 - Electronics (only if they don't exist)
  const existingProducts = await prisma.product.count();

  if (existingProducts === 0) {
    console.log('Creating products...');
    await prisma.product.createMany({
      data: [
      {
        name: 'Laptop Pro 15',
        category: Category.ELECTRONICS,
        price: 1299.99,
        quantity: 25,
        storeId: store1.id,
        createdBy: 'system',
      },
      {
        name: 'Wireless Mouse',
        category: Category.ELECTRONICS,
        price: 29.99,
        quantity: 150,
        storeId: store1.id,
        createdBy: 'system',
      },
      {
        name: 'USB-C Hub',
        category: Category.ELECTRONICS,
        price: 49.99,
        quantity: 75,
        storeId: store1.id,
        createdBy: 'system',
      },
      {
        name: '4K Monitor',
        category: Category.ELECTRONICS,
        price: 399.99,
        quantity: 8,
        storeId: store1.id,
        createdBy: 'system',
      },
      {
        name: 'Mechanical Keyboard',
        category: Category.ELECTRONICS,
        price: 129.99,
        quantity: 45,
        storeId: store1.id,
        createdBy: 'system',
      },
      {
        name: 'Noise-Canceling Headphones',
        category: Category.ELECTRONICS,
        price: 249.99,
        quantity: 3,
        storeId: store1.id,
        createdBy: 'system',
      },
    ],
  });

  // Create products for Store 2 - Fashion
  await prisma.product.createMany({
    data: [
      {
        name: 'Designer Jeans',
        category: Category.CLOTHING,
        price: 89.99,
        quantity: 60,
        storeId: store2.id,
        createdBy: 'system',
      },
      {
        name: 'Leather Jacket',
        category: Category.CLOTHING,
        price: 299.99,
        quantity: 15,
        storeId: store2.id,
        createdBy: 'system',
      },
      {
        name: 'Summer Dress',
        category: Category.CLOTHING,
        price: 79.99,
        quantity: 5,
        storeId: store2.id,
        createdBy: 'system',
      },
      {
        name: 'Running Shoes',
        category: Category.CLOTHING,
        price: 119.99,
        quantity: 40,
        storeId: store2.id,
        createdBy: 'system',
      },
      {
        name: 'Winter Coat',
        category: Category.CLOTHING,
        price: 199.99,
        quantity: 20,
        storeId: store2.id,
        createdBy: 'system',
      },
    ],
  });

  // Create products for Store 3 - Sports
  await prisma.product.createMany({
    data: [
      {
        name: 'Yoga Mat',
        category: Category.SPORTS,
        price: 34.99,
        quantity: 100,
        storeId: store3.id,
        createdBy: 'system',
      },
      {
        name: 'Dumbbells Set 20lb',
        category: Category.SPORTS,
        price: 89.99,
        quantity: 30,
        storeId: store3.id,
        createdBy: 'system',
      },
      {
        name: 'Basketball',
        category: Category.SPORTS,
        price: 29.99,
        quantity: 50,
        storeId: store3.id,
        createdBy: 'system',
      },
      {
        name: 'Tennis Racket',
        category: Category.SPORTS,
        price: 149.99,
        quantity: 7,
        storeId: store3.id,
        createdBy: 'system',
      },
      {
        name: 'Resistance Bands',
        category: Category.SPORTS,
        price: 24.99,
        quantity: 80,
        storeId: store3.id,
        createdBy: 'system',
      },
    ],
  });

  // Create products for Store 4 - Books & Mixed
  await prisma.product.createMany({
    data: [
      {
        name: 'The Great Novel',
        category: Category.BOOKS,
        price: 19.99,
        quantity: 120,
        storeId: store4.id,
        createdBy: 'system',
      },
      {
        name: 'Programming Guide',
        category: Category.BOOKS,
        price: 49.99,
        quantity: 2,
        storeId: store4.id,
        createdBy: 'system',
      },
      {
        name: 'Cookbook Collection',
        category: Category.BOOKS,
        price: 34.99,
        quantity: 45,
        storeId: store4.id,
        createdBy: 'system',
      },
      {
        name: 'Office Desk',
        category: Category.FURNITURE,
        price: 299.99,
        quantity: 10,
        storeId: store4.id,
        createdBy: 'system',
      },
      {
        name: 'Ergonomic Chair',
        category: Category.FURNITURE,
        price: 399.99,
        quantity: 6,
        storeId: store4.id,
        createdBy: 'system',
      },
      {
        name: 'Organic Coffee Beans',
        category: Category.FOOD,
        price: 14.99,
        quantity: 200,
        storeId: store4.id,
        createdBy: 'system',
      },
    ],
    });

    console.log('Created 27 products');
  } else {
    console.log(`Products already exist (${existingProducts} found), skipping...`);
  }

  console.log('Seed completed successfully!');
  console.log('Created/verified 4 stores');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

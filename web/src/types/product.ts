export enum Category {
  ELECTRONICS = 'ELECTRONICS',
  CLOTHING = 'CLOTHING',
  FOOD = 'FOOD',
  FURNITURE = 'FURNITURE',
  BOOKS = 'BOOKS',
  SPORTS = 'SPORTS',
  OTHER = 'OTHER',
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  quantity: number;
  storeId: string;
  store?: {
    id: string;
    name: string;
    location: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
  name: string;
  category: Category;
  price: number;
  quantity: number;
  storeId: string;
}

export interface UpdateProductInput {
  name?: string;
  category?: Category;
  price?: number;
  quantity?: number;
  storeId?: string;
}

export interface ProductFilters {
  search?: string;
  category?: Category;
  minPrice?: number;
  maxPrice?: number;
  minStock?: number;
  maxStock?: number;
  storeId?: string;
  page?: number;
  limit?: number;
}

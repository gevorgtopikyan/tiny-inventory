export interface Store {
  id: string;
  name: string;
  location: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  _count?: {
    products: number;
  };
}

export interface CreateStoreInput {
  name: string;
  location: string;
}

export interface UpdateStoreInput {
  name?: string;
  location?: string;
}

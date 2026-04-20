// src/domain/entities/Product.ts
export interface Product {
  id: string;
  name: string;
  sku: string;
  slug: string;
  description?: string;
  unit: string;
  weightKg: number;
  basePrice: number;
  images: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// src/domain/entities/Warehouse.ts
export interface Warehouse {
  id: string;
  name: string;
  address: string;
  latitude?: number;
  longitude?: number;
  isCore: boolean;
  agencyId?: string;
}

// src/domain/entities/Batch.ts
export type InventoryStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD' | 'DAMAGED' | 'EXPIRED';

export interface Batch {
  id: string;
  batchCode: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  initialQty: number;
  costPrice: number;
  expiryDate: Date;
  receivedAt: Date;
  status: InventoryStatus;
  version: number;
}

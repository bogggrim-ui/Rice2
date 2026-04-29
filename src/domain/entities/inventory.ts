// src/domain/entities/Product.ts
export interface Product {
  id: string;
  name: string;
  sku: string;
  slug: string;
  description?: string | null;
  unit: string;
  weightKg: any;
  basePrice: any;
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
  latitude?: any;
  longitude?: any;
  isCore: boolean;
  agencyId?: string | null;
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
  costPrice: any; // Using any for compatibility with Prisma.Decimal
  expiryDate: Date;
  receivedAt: Date;
  status: InventoryStatus;
  version: number;
}

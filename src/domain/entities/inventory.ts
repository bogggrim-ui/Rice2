export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  slug: string;
  description?: string | null;
  unit: string;
  weightKg: any;
  basePrice: any;
  images: any; // Using any for compatibility between string (SQLite) and string[] (Postgres)
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  category?: Category | null;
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
export type InventoryStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD' | 'DAMAGED' | 'EXPIRED' | 'IN_TRANSIT';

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

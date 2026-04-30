import { Product, Batch, Warehouse } from "../entities/inventory";

export interface IInventoryRepository {
  // Product Management
  createProduct(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product>;
  updateProduct(id: string, data: Partial<Product>): Promise<Product>;
  getProductById(id: string): Promise<Product | null>;
  getAllProducts(includeInactive?: boolean): Promise<Product[]>;

  // Category Management
  getAllCategories(): Promise<any[]>;
  createCategory(data: { name: string; slug: string; icon?: string; description?: string }): Promise<any>;

  // Warehouse Management
  createWarehouse(data: Omit<Warehouse, 'id'>): Promise<Warehouse>;
  getAllWarehouses(): Promise<Warehouse[]>;
  getWarehouseById(id: string): Promise<Warehouse | null>;

  // Batch / Inventory Management (FEFO)
  createBatch(data: Omit<Batch, 'id' | 'receivedAt' | 'version'>, tx?: any): Promise<Batch>;
  getBatchesByProduct(productId: string, tx?: any): Promise<Batch[]>;
  updateBatch(id: string, data: any, tx?: any): Promise<Batch>;
  createReservation(data: any, tx?: any): Promise<any>;
  deleteReservations(orderId: string, tx?: any): Promise<any>;
  getReservations(orderId: string, tx?: any): Promise<any[]>;
  getInventorySummary(filters?: { agencyId?: string; warehouseId?: string; productId?: string }): Promise<any>;
  updateBatchesStatus(where: any, status: any): Promise<number>;
  getExpiringBatches(now: Date, soon: Date): Promise<any[]>;
  
  // Virtual Stock
  updateVirtualStock(productId: string, delta: number, tx?: any): Promise<any>;
}

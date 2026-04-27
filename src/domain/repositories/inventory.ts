import { Product, Batch, Warehouse } from "../entities/inventory";

export interface IInventoryRepository {
  // Product Management
  createProduct(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product>;
  updateProduct(id: string, data: Partial<Product>): Promise<Product>;
  getProductById(id: string): Promise<Product | null>;
  getAllProducts(includeInactive?: boolean): Promise<Product[]>;

  // Warehouse Management
  createWarehouse(data: Omit<Warehouse, 'id'>): Promise<Warehouse>;
  getAllWarehouses(): Promise<Warehouse[]>;
  getWarehouseById(id: string): Promise<Warehouse | null>;

  // Batch / Inventory Management (FEFO)
  createBatch(data: Omit<Batch, 'id' | 'receivedAt' | 'version'>): Promise<Batch>;
  getBatchesByProduct(productId: string): Promise<Batch[]>;
  getInventorySummary(filters?: { agencyId?: string; warehouseId?: string }): Promise<any>;
}

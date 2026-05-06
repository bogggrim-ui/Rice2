export interface IInventoryPredictor {
  getHealth(productId: string, warehouseId?: string): Promise<any>;
  getWarehouseSummary(warehouseId: string): Promise<any>;
}

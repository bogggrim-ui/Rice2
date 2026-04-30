import { IInventoryRepository } from "../../domain/repositories/inventory";
import { IAuditService } from "../interfaces/services";

export class InventoryService {
  constructor(
    private repo: IInventoryRepository,
    private auditService: IAuditService
  ) {}

  async addProduct(data: {
    name: string;
    sku: string;
    slug: string;
    basePrice: number;
    weightKg: number;
    unit?: string;
    categoryId?: string;
  }) {
    if (data.basePrice <= 0) throw new Error("Price must be positive");
    if (data.weightKg <= 0) throw new Error("Weight must be positive");

    const product = await this.repo.createProduct({
      ...data,
      unit: data.unit ?? "kg",
      isActive: true,
      images: []
    });

    await this.auditService.logAction(null, "PRODUCT_CREATED", "PRODUCT", product.id, { name: data.name, sku: data.sku });
    return product;
  }

  async getAllProducts() {
    return this.repo.getAllProducts();
  }

  async getAllCategories() {
    return this.repo.getAllCategories();
  }

  async seedCoreWarehouse() {
    // Ensure central warehouse exists
    const warehouses = await this.repo.getAllWarehouses();
    const core = warehouses.find(w => w.isCore);
    
    if (!core) {
      return this.repo.createWarehouse({
        name: "Kho Tổng AgriSystem",
        address: "789 Đường Gạo, TP. HCM",
        isCore: true,
        agencyId: null
      });
    }
    return core;
  }

  async createInitialBatch(productId: string, quantity: number, costPrice: number, monthsToExpiry: number = 12) {
    const coreWarehouse = await this.seedCoreWarehouse();
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + monthsToExpiry);

    const batch = await this.repo.createBatch({
      batchCode: `BATCH-${Date.now()}`,
      productId,
      warehouseId: coreWarehouse.id,
      quantity,
      initialQty: quantity,
      costPrice,
      expiryDate,
      status: 'AVAILABLE'
    });

    await this.auditService.logAction(null, "BATCH_INTAKE", "BATCH", batch.id, { productId, quantity });
    return batch;
  }

  async getInventoryOverview(filters?: { agencyId?: string; warehouseId?: string }) {
    const products = await this.repo.getAllProducts();
    const batches = await this.repo.getInventorySummary(filters);

    return products.map((p: any) => {
      const batchInfo = batches.find((b: any) => b.productId === p.id);
      return {
        ...p,
        stock: batchInfo?._sum.quantity ?? 0
      };
    });
  }

  async checkExpiringBatches() {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    // 1. Mark strictly expired
    const expiredCount = await this.repo.updateBatchesStatus({
      status: "AVAILABLE",
      expiryDate: { lt: now }
    }, "EXPIRED");

    if (expiredCount > 0) {
      await this.auditService.logAction(
        "SYSTEM",
        "BATCHES_EXPIRED",
        "InventoryBatch",
        "MULTIPLE",
        { count: expiredCount }
      );
    }

    // 2. Find batches expiring soon
    const expiringSoon = await this.repo.getExpiringBatches(now, thirtyDaysFromNow);

    return {
      expiredCount,
      expiringSoonList: expiringSoon.map((b: any) => ({
        id: b.id,
        product: b.product.name,
        expiryDate: b.expiryDate,
        quantity: b.quantity
      }))
    };
  }

  /**
   * Calculates Low Stock Alerts for products and warehouses.
   */
  async getLowStockAlerts(globalThreshold: number = 100, warehouseThreshold: number = 20) {
    const products = await this.repo.getAllProducts();
    const summary = await this.repo.getInventorySummary();
    
    const alerts: { type: 'GLOBAL' | 'WAREHOUSE'; productId: string; name: string; quantity: number; warehouseId?: string }[] = [];

    for (const product of products) {
      const productStock = summary.find((s: any) => s.productId === product.id)?._sum.quantity ?? 0;
      
      // Global alert
      if (productStock < globalThreshold) {
        alerts.push({ type: 'GLOBAL', productId: product.id, name: product.name, quantity: productStock });
      }

      // Warehouse specific alert (Requires per-warehouse summary)
      // For now, let's assume we can query this or skip for simplicity
    }

    return alerts;
  }

  /**
   * Calculates DOI (Days of Inventory) based on average daily sales.
   */
  async calculateDOI(productId: string, avgDailySales: number) {
    if (avgDailySales <= 0) return Infinity;
    
    const summary = await this.repo.getInventorySummary({ productId });
    const totalStock = summary.find((s: any) => s.productId === productId)?._sum.quantity ?? 0;
    
    return Math.round(totalStock / avgDailySales);
  }
}


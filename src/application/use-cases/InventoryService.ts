import { IInventoryRepository } from "../../domain/repositories/inventory";
import { PrismaInventoryRepository } from "../../infrastructure/repositories/PrismaInventoryRepository";
import { AuditService } from "./AuditService";

const auditService = new AuditService();

export class InventoryService {
  private repo: IInventoryRepository;

  constructor(repo: IInventoryRepository = new PrismaInventoryRepository()) {
    this.repo = repo;
  }

  async addProduct(data: {
    name: string;
    sku: string;
    slug: string;
    basePrice: number;
    weightKg: number;
    unit?: string;
  }) {
    if (data.basePrice <= 0) throw new Error("Price must be positive");
    if (data.weightKg <= 0) throw new Error("Weight must be positive");

    const product = await this.repo.createProduct({
      ...data,
      unit: data.unit ?? "kg",
      isActive: true,
      images: []
    });

    await auditService.logAction(null, "PRODUCT_CREATED", "PRODUCT", product.id, { name: data.name, sku: data.sku });
    return product;
  }

  async getAllProducts() {
    return this.repo.getAllProducts();
  }

  async seedCoreWarehouse() {
    // Ensure central warehouse exists
    const warehouses = await this.repo.getAllWarehouses();
    const core = warehouses.find(w => w.isCore);
    
    if (!core) {
      return this.repo.createWarehouse({
        name: "Kho Tổng AgriSystem",
        address: "789 Đường Gạo, TP. HCM",
        isCore: true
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

    await auditService.logAction(null, "BATCH_INTAKE", "BATCH", batch.id, { productId, quantity });
    return batch;
  }

  async getInventoryOverview(filters?: { agencyId?: string; warehouseId?: string }) {
    const products = await this.repo.getAllProducts();
    const batches = await this.repo.getInventorySummary(filters);

    return products.map(p => {
      const batchInfo = batches.find((b: any) => b.productId === p.id);
      return {
        ...p,
        stock: batchInfo?._sum.quantity ?? 0
      };
    });
  }
}


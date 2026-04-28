import { IInventoryRepository } from "../../domain/repositories/inventory";
import { PrismaInventoryRepository } from "../../infrastructure/repositories/PrismaInventoryRepository";
import { IAuditService } from "../interfaces/services";
import { prisma } from "../../infrastructure/database/client";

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

    await this.auditService.logAction(null, "BATCH_INTAKE", "BATCH", batch.id, { productId, quantity });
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

  async checkExpiringBatches() {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    // 1. Mark strictly expired
    const expiredResult = await prisma.batch.updateMany({
      where: {
        status: "AVAILABLE",
        expiryDate: { lt: now }
      },
      data: {
        status: "EXPIRED"
      }
    });

    if (expiredResult.count > 0) {
      await this.auditService.logAction(
        "SYSTEM",
        "BATCHES_EXPIRED",
        "InventoryBatch",
        "MULTIPLE",
        { count: expiredResult.count }
      );
    }

    // 2. Find batches expiring soon
    const expiringSoon = await prisma.batch.findMany({
      where: {
        status: "AVAILABLE",
        expiryDate: {
          gt: now,
          lt: thirtyDaysFromNow
        }
      },
      include: { product: true }
    });

    return {
      expiredCount: expiredResult.count,
      expiringSoonList: expiringSoon.map((b: any) => ({
        id: b.id,
        product: b.product.name,
        expiryDate: b.expiryDate,
        quantity: b.quantity
      }))
    };
  }

  async getStockLevels() {
    const levels = await prisma.batch.groupBy({
      by: ["productId"],
      where: { status: "AVAILABLE" },
      _sum: { quantity: true }
    });

    return levels;
  }
}


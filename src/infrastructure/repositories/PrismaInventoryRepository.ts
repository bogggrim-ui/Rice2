import { prisma } from "../database/client";
import { IInventoryRepository } from "../../domain/repositories/inventory";
import { Product, Batch, Warehouse } from "../../domain/entities/inventory";


export class PrismaInventoryRepository implements IInventoryRepository {
  async createProduct(data: any): Promise<Product> {
    const product = await prisma.product.create({ data });
    return this.mapProduct(product);
  }

  async updateProduct(id: string, data: any): Promise<Product> {
    const product = await prisma.product.update({ where: { id }, data });
    return this.mapProduct(product);
  }

  async getProductById(id: string): Promise<Product | null> {
    const product = await prisma.product.findUnique({ where: { id } });
    return product ? this.mapProduct(product) : null;
  }

  async getAllProducts(includeInactive = false): Promise<Product[]> {
    const products = await prisma.product.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: { createdAt: 'desc' }
    });
    return products.map(this.mapProduct);
  }

  async createWarehouse(data: any): Promise<Warehouse> {
    const warehouse = await prisma.warehouse.create({ data });
    return this.mapWarehouse(warehouse);
  }

  async getAllWarehouses(): Promise<Warehouse[]> {
    const warehouses = await prisma.warehouse.findMany({ orderBy: { isCore: 'desc' } });
    return warehouses.map(this.mapWarehouse);
  }

  async getWarehouseById(id: string): Promise<Warehouse | null> {
    const warehouse = await prisma.warehouse.findUnique({ where: { id } });
    return warehouse ? this.mapWarehouse(warehouse) : null;
  }

  async createBatch(data: any): Promise<Batch> {
    const batch = await prisma.batch.create({ data });
    return this.mapBatch(batch);
  }

  async getBatchesByProduct(productId: string): Promise<Batch[]> {
    const batches = await prisma.batch.findMany({
      where: { productId, quantity: { gt: 0 } },
      orderBy: { expiryDate: 'asc' } // FEFO
    });
    return batches.map(this.mapBatch);
  }

  async getInventorySummary(filters?: { agencyId?: string; warehouseId?: string }): Promise<any> {
    const where: any = { status: 'AVAILABLE' };
    
    if (filters?.warehouseId) {
      where.warehouseId = filters.warehouseId;
    } else if (filters?.agencyId) {
      where.warehouse = { agencyId: filters.agencyId };
    }

    const summary = await prisma.batch.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      where
    });
    return summary;
  }

  // Helpers to convert Prisma models (with Decimals) to Domain entities
  private mapProduct(p: any): Product {
    return {
      ...p,
      weightKg: Number(p.weightKg),
      basePrice: Number(p.basePrice)
    };
  }

  private mapWarehouse(w: any): Warehouse {
    return {
      ...w,
      latitude: w.latitude ? Number(w.latitude) : undefined,
      longitude: w.longitude ? Number(w.longitude) : undefined
    };
  }

  private mapBatch(b: any): Batch {
    return {
      ...b,
      costPrice: Number(b.costPrice)
    };
  }
}

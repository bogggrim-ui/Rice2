import { prisma } from "../database/client";
import { Prisma } from "../database/prisma-types";
import { IFinancialRepository } from "../../domain/repositories/financial";
import { IOrderRepository } from "../../domain/repositories/order";
import { IInventoryRepository } from "../../domain/repositories/inventory";
import { IUnitOfWork } from "../../domain/interfaces/unit-of-work";

export class PrismaUnitOfWork implements IUnitOfWork {
  async runInTransaction<T>(work: (tx: any) => Promise<T>): Promise<T> {
    return await prisma.$transaction(work);
  }
}

export class PrismaFinancialRepository implements IFinancialRepository {
  async updateUserBalance(userId: string, delta: any, field: 'balance' | 'pendingBalance' | 'currentDebt', tx?: any) {
    const client = tx || prisma;
    return await client.user.update({
      where: { id: userId },
      data: { [field]: { increment: delta } }
    });
  }

  async setUserBalance(userId: string, amount: any, tx?: any) {
    const client = tx || prisma;
    return await client.user.update({
      where: { id: userId },
      data: { balance: amount }
    });
  }

  async createLedgerEntry(data: any, tx?: any) {
    const client = tx || prisma;
    return await client.ledgerEntry.create({ data });
  }

  async updateLedgerEntry(id: string, data: any, tx?: any) {
    const client = tx || prisma;
    return await client.ledgerEntry.update({
      where: { id },
      data
    });
  }

  async getLedgerEntries(userId: string, tx?: any) {
    const client = tx || prisma;
    return await client.ledgerEntry.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" }
    });
  }

  async createCommission(data: any, tx?: any) {
    const client = tx || prisma;
    return await client.commission.create({ data });
  }

  async getCommissionsByOrder(orderId: string, status?: string[]) {
    return await prisma.commission.findMany({
      where: { 
        orderId, 
        ...(status ? { status: { in: status as any } } : {}) 
      }
    });
  }

  async updateCommissionStatus(commId: string, status: string, tx?: any) {
    const client = tx || prisma;
    return await client.commission.update({
      where: { id: commId },
      data: { status: status as any }
    });
  }
}

export class PrismaOrderRepository implements IOrderRepository {
  async createOrder(data: any, tx?: any) {
    const client = tx || prisma;
    return await client.order.create({ data, include: { items: true } });
  }

  async getOrderById(id: string) {
    return await prisma.order.findUnique({
      where: { id },
      include: { 
        items: { include: { product: true } },
        user: true,
        payments: true,
        commissions: { include: { user: true } }
      },
    });
  }

  async updateOrderStatus(id: string, status: any, tx?: any) {
    const client = tx || prisma;
    return await client.order.update({
      where: { id },
      data: { status }
    });
  }

  async getActiveShipments() {
    return await prisma.order.findMany({
      where: { status: { in: ["PAID", "SHIPPING"] } },
      include: { items: { include: { product: true } }, user: true },
      orderBy: { createdAt: "desc" }
    });
  }

  async getOrdersWithExpiredReservations(now: Date) {
    return await prisma.order.findMany({
      where: {
        status: "DRAFT",
        reservationExpiresAt: { lt: now }
      },
      include: { items: true }
    });
  }
}

export class PrismaInventoryRepository implements IInventoryRepository {
  async createProduct(data: any) { return await prisma.product.create({ data }); }
  async updateProduct(id: string, data: any) { return await prisma.product.update({ where: { id }, data }); }
  async getProductById(id: string) { return await prisma.product.findUnique({ where: { id } }); }
  async getAllProducts() {
    return await prisma.product.findMany({
      include: {
        category: true,
        wholesaleTiers: { orderBy: { minQty: "asc" } },
      },
    });
  }

  async getAllCategories() { return await prisma.category.findMany({ orderBy: { sortOrder: 'asc' } }); }
  async createCategory(data: any) { return await prisma.category.create({ data }); }

  async createWarehouse(data: any) { return await prisma.warehouse.create({ data }); }
  async getAllWarehouses() { return await prisma.warehouse.findMany({ include: { batches: true } }); }
  async getWarehouseById(id: string) { return await prisma.warehouse.findUnique({ where: { id } }); }

  async createBatch(data: any, tx?: any) {
    const client = tx || prisma;
    return await client.batch.create({ data });
  }

  async getBatchesByProduct(productId: string, tx?: any) {
    const client = tx || prisma;
    return await client.batch.findMany({
      where: { productId, status: "AVAILABLE", quantity: { gt: 0 } },
      orderBy: { expiryDate: "asc" }
    });
  }

  async updateBatch(id: string, data: any, tx?: any) {
    const client = tx || prisma;
    return await client.batch.update({ where: { id }, data });
  }

  async createReservation(data: any, tx?: any) {
    const client = tx || prisma;
    return await client.inventoryReservation.create({ data });
  }

  async deleteReservations(orderId: string, tx?: any) {
    const client = tx || prisma;
    return await client.inventoryReservation.deleteMany({ where: { orderId } });
  }

  async getReservations(orderId: string, tx?: any) {
    const client = tx || prisma;
    return await client.inventoryReservation.findMany({ 
      where: { orderId },
      include: { batch: true }
    });
  }

  async getInventorySummary(filters?: { agencyId?: string; warehouseId?: string; productId?: string }) {
    const where: any = { status: "AVAILABLE" };
    if (filters?.productId) where.productId = filters.productId;
    if (filters?.warehouseId) where.warehouseId = filters.warehouseId;
    if (filters?.agencyId) {
      where.warehouse = { agencyId: filters.agencyId };
    }

    return await prisma.batch.groupBy({
      by: ['productId'],
      where,
      _sum: { quantity: true }
    });
  }

  async updateBatchesStatus(where: any, status: any) {
    const result = await prisma.batch.updateMany({
      where,
      data: { status }
    });
    return result.count;
  }

  async getExpiringBatches(now: Date, soon: Date) {
    return await prisma.batch.findMany({
      where: {
        status: "AVAILABLE",
        expiryDate: { gt: now, lt: soon }
      },
      include: { product: true }
    });
  }

  async updateVirtualStock(productId: string, delta: number, tx?: any) {
    const client = tx || prisma;
    return await client.product.update({
      where: { id: productId },
      data: { virtualQuantity: { increment: delta } }
    });
  }
}

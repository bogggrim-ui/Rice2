import { Prisma } from "../../infrastructure/database/prisma-types";
import { ILogisticsService } from "@/application/interfaces/services";
import { IInventoryRepository } from "../../domain/repositories/inventory";
import { BatchAllocator } from "./BatchAllocator";

export class FulfillmentService {
  private allocator = new BatchAllocator();

  constructor(
    private inventoryRepo: IInventoryRepository,
    private logisticsService: ILogisticsService
  ) {}

  /**
   * SOFT RESERVATION: Decrements virtual stock.
   */
  async reserveVirtual(
    items: { productId: string; quantity: number }[],
    tx?: any
  ) {
    for (const item of items) {
      await this.inventoryRepo.updateVirtualStock(item.productId, -item.quantity, tx);
    }
  }

  /**
   * HARD ALLOCATION: Atomically decrements physical batches and creates reservations.
   * Now uses BatchAllocator for high leverage.
   */
  async allocatePhysical(
    orderId: string, 
    items: { productId: string; quantity: number }[],
    customerLocation?: { lat: number; lon: number },
    tx?: any
  ) {
    const reservationExpiresAt = new Date(Date.now() + 15 * 60 * 1000); 

    // 1. Gather all candidate batches from potential warehouses
    const allCandidateBatches: any[] = [];
    
    for (const item of items) {
      let candidates: any[] = [];
      if (customerLocation) {
        candidates = await this.logisticsService.findCandidateWarehouses(
          customerLocation.lat, customerLocation.lon, item.productId, item.quantity, 3
        );
      } else {
        const warehouses = await this.inventoryRepo.getAllWarehouses();
        candidates = warehouses.map(w => ({ id: w.id }));
      }

      const candidateIds = candidates.map(c => c.id);
      const productBatches = await this.inventoryRepo.getBatchesByProduct(item.productId, tx);
      
      allCandidateBatches.push(...productBatches.filter(b => candidateIds.includes(b.warehouseId)));
    }

    // 2. Use the Deep Module to calculate the plan
    const plan = this.allocator.calculatePlan(items, allCandidateBatches, "FEFO");

    if (!plan.isComplete) {
      throw new Error("Không đủ hàng vật lý trong kho ứng viên để hoàn tất đơn hàng");
    }

    // 3. Execute the plan (Persistence)
    for (const step of plan.steps) {
      await this.inventoryRepo.updateBatch(step.batchId, {
        quantity: { decrement: step.quantity },
        status: "AVAILABLE" // Or RESERVED if quantity becomes 0, but usually we just track quantity
      }, tx);

      await this.inventoryRepo.createReservation({
        orderId,
        batchId: step.batchId,
        quantity: step.quantity,
        expiresAt: reservationExpiresAt
      }, tx);
    }
  }

  /**
   * Release resources (both virtual and physical)
   */
  async release(orderId: string, items: { productId: string; quantity: number }[], tx?: any) {
    for (const item of items) {
      await this.inventoryRepo.updateVirtualStock(item.productId, item.quantity, tx);
    }

    const reservations = await this.inventoryRepo.getReservations(orderId, tx);
    for (const res of reservations) {
      await this.inventoryRepo.updateBatch(res.batchId, {
        quantity: { increment: res.quantity },
        status: "AVAILABLE"
      }, tx);
    }

    await this.inventoryRepo.deleteReservations(orderId, tx);
  }
}

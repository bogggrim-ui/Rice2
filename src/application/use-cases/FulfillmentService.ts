import { Prisma } from "../../infrastructure/database/prisma-types";
import { ILogisticsService } from "../interfaces/services";
import { IInventoryRepository } from "../../domain/repositories/inventory";

export class FulfillmentService {
  constructor(
    private inventoryRepo: IInventoryRepository,
    private logisticsService: ILogisticsService
  ) {}

  /**
   * SOFT RESERVATION: Decrements virtual stock.
   * Very fast, suitable for high-concurrency order creation.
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
   * This is called when payment is confirmed or when we want to lock specific batches.
   */
  async allocatePhysical(
    orderId: string, 
    items: { productId: string; quantity: number }[],
    customerLocation?: { lat: number; lon: number },
    tx?: any
  ) {
    const reservationExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    for (const item of items) {
      // 1. Smart Routing (Hybrid: Top 3 candidates)
      let candidates: any[] = [];
      if (customerLocation) {
        candidates = await this.logisticsService.findCandidateWarehouses(
          customerLocation.lat, 
          customerLocation.lon, 
          item.productId, 
          item.quantity,
          3 // Top 3 nearest
        );
      } else {
        // Fallback to all warehouses if no location
        const warehouses = await this.inventoryRepo.getAllWarehouses();
        candidates = warehouses.map(w => ({ id: w.id }));
      }

      // 2. Batch Selection (FEFO across candidates)
      let remainingToReserve = item.quantity;
      const candidateIds = candidates.map(c => c.id);
      
      // Fetch and combine batches from all candidate warehouses, then sort by FEFO
      const allBatches = await this.inventoryRepo.getBatchesByProduct(item.productId, tx);
      const batches = allBatches
        .filter(b => candidateIds.includes(b.warehouseId))
        .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

      for (const batch of batches) {
        if (remainingToReserve === 0) break;
        const reserveAmount = Math.min(batch.quantity, remainingToReserve);
        
        await this.inventoryRepo.updateBatch(batch.id, {
          quantity: { decrement: reserveAmount },
          status: batch.quantity === reserveAmount ? "RESERVED" : "AVAILABLE"
        }, tx);

        await this.inventoryRepo.createReservation({
          orderId,
          batchId: batch.id,
          quantity: reserveAmount,
          expiresAt: reservationExpiresAt
        }, tx);

        remainingToReserve -= reserveAmount;
      }

      if (remainingToReserve > 0) {
        throw new Error(`Không đủ hàng vật lý trong kho ứng viên cho sản phẩm ${item.productId}`);
      }
    }
  }

  /**
   * Release resources (both virtual and physical)
   */
  async release(orderId: string, items: { productId: string; quantity: number }[], tx?: any) {
    // 1. Restore Virtual Stock
    for (const item of items) {
      await this.inventoryRepo.updateVirtualStock(item.productId, item.quantity, tx);
    }

    // 2. Restore Physical Stock if allocated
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

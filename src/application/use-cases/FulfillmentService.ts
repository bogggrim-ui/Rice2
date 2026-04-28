import { prisma } from "../../infrastructure/database/client";
import { Prisma } from "@prisma/client";
import { ILogisticsService } from "../interfaces/services";

export class FulfillmentService {
  constructor(private logisticsService: ILogisticsService) {}

  /**
   * High-leverage method to allocate inventory for an order.
   * Deep Module: Handles warehouse selection, FEFO batch selection, and reservation state.
   */
  async allocate(
    orderId: string, 
    items: { productId: string; quantity: number }[],
    customerLocation?: { lat: number; lon: number },
    tx?: Prisma.TransactionClient
  ) {
    const client = tx || prisma;
    const reservationExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    return await (client as any).$transaction(async (tx: Prisma.TransactionClient) => {
      for (const item of items) {
        let warehouseId: string | undefined;
        
        // 1. Smart Routing: Find nearest warehouse with stock
        if (customerLocation) {
          const nearest = await this.logisticsService.findNearestWarehouse(
            customerLocation.lat, 
            customerLocation.lon, 
            item.productId, 
            item.quantity
          );
          if (nearest) warehouseId = nearest.id;
        }

        // 2. Batch Selection (FEFO)
        let remainingToReserve = item.quantity;
        const batches = await tx.batch.findMany({
          where: { 
            productId: item.productId, 
            status: "AVAILABLE", 
            quantity: { gt: 0 },
            ...(warehouseId ? { warehouseId } : {})
          },
          orderBy: { expiryDate: "asc" },
        });

        // Fallback to any warehouse if nearest fails
        const finalBatches = (batches.length === 0 && warehouseId) 
          ? await tx.batch.findMany({
              where: { productId: item.productId, status: "AVAILABLE", quantity: { gt: 0 } },
              orderBy: { expiryDate: "asc" }
            })
          : batches;

        for (const batch of finalBatches) {
          if (remainingToReserve === 0) break;
          const reserveAmount = Math.min(batch.quantity, remainingToReserve);
          
          // 3. Atomically decrement batch and create reservation
          await tx.batch.update({
            where: { id: batch.id },
            data: { 
              quantity: { decrement: reserveAmount },
              status: batch.quantity === reserveAmount ? "RESERVED" : "AVAILABLE"
            },
          });

          await tx.inventoryReservation.create({
            data: {
              orderId,
              batchId: batch.id,
              quantity: reserveAmount,
              expiresAt: reservationExpiresAt
            }
          });

          remainingToReserve -= reserveAmount;
        }

        if (remainingToReserve > 0) {
          throw new Error(`Không đủ tồn kho để phân bổ sản phẩm ${item.productId}`);
        }
      }
    });
  }

  /**
   * Release resources back to the pool
   */
  async release(orderId: string, tx: Prisma.TransactionClient) {
    const reservations = await tx.inventoryReservation.findMany({
      where: { orderId },
      include: { batch: true }
    });

    for (const res of reservations) {
      await tx.batch.update({
        where: { id: res.batchId },
        data: { 
          quantity: { increment: res.quantity },
          status: "AVAILABLE"
        }
      });
    }

    await tx.inventoryReservation.deleteMany({
      where: { orderId }
    });
  }
}

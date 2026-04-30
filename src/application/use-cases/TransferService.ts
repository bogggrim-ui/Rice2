import { prisma } from "../../infrastructure/database/client";
import { IInventoryRepository } from "../../domain/repositories/inventory";
import { IUnitOfWork } from "../../domain/interfaces/unit-of-work";

export class TransferService {
  constructor(
    private inventoryRepo: IInventoryRepository,
    private unitOfWork: IUnitOfWork
  ) {}

  /**
   * STEP 1: Initiate Transfer (Outbound)
   * Decrements source quantity and marks as IN_TRANSIT.
   */
  async initiateTransfer(
    fromWarehouseId: string,
    toWarehouseId: string,
    items: { batchId: string; quantity: number }[],
    notes?: string
  ) {
    return this.unitOfWork.runInTransaction(async (tx) => {
      const transferNumber = `TRF-${Date.now()}`;
      
      const transfer = await tx.stockTransfer.create({
        data: {
          transferNumber,
          fromWarehouseId,
          toWarehouseId,
          notes,
          status: "SHIPPED", // Immediately shipped for simplicity, or PENDING if approval needed
          items: {
            create: items.map(item => ({
              batchId: item.batchId,
              quantity: item.quantity
            }))
          }
        }
      });

      for (const item of items) {
        const batch = await tx.batch.findUnique({ where: { id: item.batchId } });
        if (!batch || batch.quantity < item.quantity) {
          throw new Error(`Batch ${item.batchId} không đủ hàng để chuyển`);
        }

        // Create a mirror batch in the destination warehouse with status IN_TRANSIT
        // This keeps the original batch's history (expiry date, cost price)
        await tx.batch.update({
          where: { id: item.batchId },
          data: { quantity: { decrement: item.quantity } }
        });

        await tx.batch.create({
          data: {
            batchCode: `${batch.batchCode}-TRF-${transfer.id.slice(-4)}`,
            productId: batch.productId,
            warehouseId: toWarehouseId,
            quantity: item.quantity,
            initialQty: item.quantity,
            costPrice: batch.costPrice,
            expiryDate: batch.expiryDate,
            status: "IN_TRANSIT",
            notes: `Đang chuyển từ ${fromWarehouseId}. Lô gốc: ${batch.batchCode}`
          }
        });
      }

      return transfer;
    });
  }

  /**
   * STEP 2: Receive Transfer (Inbound)
   * Marks IN_TRANSIT batches as AVAILABLE in the destination warehouse.
   */
  async receiveTransfer(transferId: string) {
    return this.unitOfWork.runInTransaction(async (tx) => {
      const transfer = await tx.stockTransfer.findUnique({
        where: { id: transferId },
        include: { items: true }
      });

      if (!transfer || transfer.status !== "SHIPPED") {
        throw new Error("Lệnh chuyển hàng không hợp lệ hoặc đã nhận");
      }

      // Find all batches created for this transfer in the destination warehouse
      // (Simplified: we use the status + destination combo)
      await tx.batch.updateMany({
        where: {
          warehouseId: transfer.toWarehouseId,
          status: "IN_TRANSIT",
          notes: { contains: transfer.fromWarehouseId } // Using notes as a weak link for now
        },
        data: { status: "AVAILABLE" }
      });

      return await tx.stockTransfer.update({
        where: { id: transferId },
        data: { 
          status: "RECEIVED",
          receivedAt: new Date()
        }
      });
    });
  }
}

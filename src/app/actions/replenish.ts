"use server";

import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";

/**
 * Agency requests rice replenishment from Main Warehouse.
 * Agencies use 'Credit' to buy from Admin.
 */
export async function replenishStockAction(productId: string, quantity: number) {
  const session = await auth();
  if (session?.user?.role !== "AGENCY") throw new Error("Unauthorized");

  const agencyId = session.user.id!;

  return prisma.$transaction(async (tx) => {
    // 1. Get Agency & Product
    const agency = await tx.user.findUnique({ where: { id: agencyId } });
    const product = await tx.product.findUnique({ where: { id: productId } });
    if (!agency || !product) throw new Error("Agency or Product not found");

    const totalCost = Number(product.basePrice) * quantity;
    const availableCredit = Number(agency.creditLimit) - Number(agency.currentDebt);

    if (totalCost > availableCredit) {
      throw new Error(`Hạn mức tín dụng không đủ. Cần ${totalCost.toLocaleString()}đ, còn lại ${availableCredit.toLocaleString()}đ`);
    }

    // 2. Find Main Warehouse (isCore: true)
    const coreWarehouse = await tx.warehouse.findFirst({ where: { isCore: true } });
    if (!coreWarehouse) throw new Error("Main warehouse not found");

    // 3. Find/Create Agency Warehouse
    let agencyWarehouse = await tx.warehouse.findFirst({ where: { agencyId: agency.id } });
    if (!agencyWarehouse) {
      agencyWarehouse = await tx.warehouse.create({
        data: {
          name: `Kho ${agency.name}`,
          address: "Địa chỉ đại lý",
          agencyId: agency.id
        }
      });
    }

    // 4. Update Agency Debt
    await tx.user.update({
      where: { id: agencyId },
      data: { currentDebt: { increment: totalCost } }
    });

    // 5. Create Batch in Agency Warehouse (Simulated shipment)
    // In a real system, this would be a 'PendingShipment' first.
    await tx.batch.create({
      data: {
        batchCode: `REPL-${Date.now()}`,
        productId,
        warehouseId: agencyWarehouse.id,
        quantity: quantity,
        initialQty: quantity,
        costPrice: product.basePrice,
        expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 6 months
        status: "AVAILABLE"
      }
    });

    // 6. Record Ledger for Agency
    await tx.ledgerEntry.create({
      data: {
        userId: agencyId,
        amount: totalCost,
        type: "DEBIT",
        balanceAfter: Number(agency.balance), // debt doesn't affect balance directly in this model
        reason: `Nhập kho từ tổng kho: ${quantity} bao ${product.name}`,
        relatedEntity: "REPLENISH"
      }
    });

    revalidatePath("/(agency)/dashboard");
    return { success: true };
  });
}

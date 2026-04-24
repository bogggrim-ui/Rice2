"use server";

import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";
import { AuditService } from "@/application/use-cases/AuditService";

const auditService = new AuditService();

/**
 * Admin approves a payout request.
 * Real money deduction happens here.
 */
export async function approvePayoutAction(payoutId: string) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  return prisma.$transaction(async (tx) => {
    const payout = await tx.payoutRequest.findUnique({
      where: { id: payoutId },
      include: { user: true }
    });

    if (!payout || payout.status !== "PENDING") {
      throw new Error("Payout not found or already processed");
    }

    // 1. Update Payout Status
    const updatedPayout = await tx.payoutRequest.update({
      where: { id: payoutId },
      data: { status: "SUCCESS" }
    });

    // 2. Create Ledger Entry (DEBIT)
    await tx.ledgerEntry.create({
      data: {
        userId: payout.userId,
        amount: -Number(payout.amount), // Negative for debit
        type: "DEBIT",
        balanceAfter: Number(payout.user?.balance || 0), // balance was decremented at request time
        reason: `Rút tiền thành công: ${payout.amount.toLocaleString()}đ`,
        relatedEntity: payoutId
      }
    });

    // 3. User balance is already reserved in pendingBalance when requested.
    // We deduct from pendingBalance now.
    await tx.user.update({
      where: { id: payout.userId },
      data: {
        pendingBalance: { decrement: payout.amount }
      }
    });

    // 4. Audit Log
    await auditService.logAction(
      session.user.id!,
      "PAYOUT_APPROVED",
      "PayoutRequest",
      payoutId,
      { amount: Number(payout.amount) }
    );

    // 5. Notify User
    await tx.notification.create({
      data: {
        userId: payout.userId,
        title: "Rút tiền thành công",
        message: `Yêu cầu rút ${payout.amount.toLocaleString()}đ của bạn đã được xử lý.`,
        type: "WALLET"
      }
    });

    revalidatePath("/(admin)/finance/payouts");
    return { success: true };
  });
}

/**
 * Admin rejects a payout and returns funds to user's balance.
 */
export async function rejectPayoutAction(payoutId: string, reason: string) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  return prisma.$transaction(async (tx) => {
    const payout = await tx.payoutRequest.findUnique({
      where: { id: payoutId }
    });

    if (!payout || payout.status !== "PENDING") throw new Error("Invalid payout");

    await tx.payoutRequest.update({
      where: { id: payoutId },
      data: { status: "REJECTED" }
    });

    // Return pending to available
    await tx.user.update({
      where: { id: payout.userId },
      data: {
        balance: { increment: payout.amount },
        pendingBalance: { decrement: payout.amount }
      }
    });

    await tx.notification.create({
      data: {
        userId: payout.userId,
        title: "Yêu cầu rút tiền bị từ chối",
        message: `Lý do: ${reason}`,
        type: "WALLET"
      }
    });

    revalidatePath("/(admin)/finance/payouts");
    return { success: true };
  });
}

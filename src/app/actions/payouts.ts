"use server";

import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";
import { TaxService } from "@/application/services/TaxService";
import { NotificationService } from "@/application/services/NotificationService";
import { EmailService } from "@/application/services/EmailService";

const taxService = new TaxService();
const notificationService = new NotificationService();
const emailService = new EmailService();

/**
 * User requests a withdrawal (Payout).
 * Threshold: 500,000đ
 */
export async function requestPayoutAction(amount: number) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  
  const userId = session.user.id!;
  const MIN_THRESHOLD = 500000;

  if (amount < MIN_THRESHOLD) {
    throw new Error(`Số tiền rút tối thiểu là ${MIN_THRESHOLD.toLocaleString()}đ`);
  }

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error("User not found");

    if (Number(user.balance) < amount) {
      throw new Error("Số dư khả dụng không đủ");
    }

    // Check for existing pending requests (prevent spam)
    const pendingRequest = await tx.payoutRequest.findFirst({
      where: { userId, status: "PENDING" }
    });
    if (pendingRequest) {
      throw new Error("Bạn đang có một yêu cầu rút tiền đang chờ xử lý");
    }

    // Tax estimation
    const taxAmount = taxService.calculateTaxDeduction(amount);
    const netAmount = amount - taxAmount;

    // 1. Move from balance to pendingBalance
    await tx.user.update({
      where: { id: userId },
      data: {
        balance: { decrement: amount },
        pendingBalance: { increment: amount }
      }
    });

    // 2. Create Payout Request
    const request = await tx.payoutRequest.create({
      data: {
        userId,
        amount,
        taxAmount,
        netAmount,
        status: "PENDING",
        bankInfo: {
          bankName: user.bankName || "",
          accountNumber: user.bankAccountNumber || "",
          accountOwner: user.bankAccountOwner || ""
        }
      }
    });

    // 3. Notify Admin (simulated)
    console.log(`[PAYOUT] New request from ${user.name}: ${amount}`);

    revalidatePath("/account");
    return { success: true, requestId: request.id };
  });
}

/**
 * Admin handles the payout (Success/Reject logic updated for PayoutRequest model)
 */
export async function handlePayoutDecisionAction(requestId: string, decision: "APPROVE" | "REJECT", adminNote?: string) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  return prisma.$transaction(async (tx) => {
    const request = await tx.payoutRequest.findUnique({
      where: { id: requestId },
      include: { user: true }
    });

    if (!request || request.status !== "PENDING") throw new Error("Invalid request");

    if (decision === "APPROVE") {
      // 1. Deduct from pendingBalance for good
      await tx.user.update({
        where: { id: request.userId },
        data: { pendingBalance: { decrement: request.amount } }
      });

      // 2. Mark Request as SUCCESS
      await tx.payoutRequest.update({
        where: { id: requestId },
        data: { status: "SUCCESS", adminNote, processedAt: new Date() }
      });

      // 3. Record Ledger (DEBIT)
      await tx.ledgerEntry.create({
        data: {
          userId: request.userId,
          amount: request.amount,
          type: "DEBIT",
          balanceAfter: Number(request.user.balance), // balance was already decremented at request time
          reason: `Rút tiền thành công (NET: ${request.netAmount.toLocaleString()}đ). ` + taxService.getTaxDescription(Number(request.amount), Number(request.taxAmount)),
          relatedEntity: "PAYOUT"
        }
      });

      await notificationService.notify(request.userId, "Rút tiền thành công", `Yêu cầu rút ${request.amount.toLocaleString()}đ đã hoàn tất.`, "WALLET");
      await emailService.sendPayoutStatus(request.user.email!, Number(request.amount), "APPROVED");

    } else {
      // REJECTED: Return pending to available
      await tx.user.update({
        where: { id: request.userId },
        data: {
          balance: { increment: request.amount },
          pendingBalance: { decrement: request.amount }
        }
      });

      await tx.payoutRequest.update({
        where: { id: requestId },
        data: { status: "REJECTED", adminNote, processedAt: new Date() }
      });

      await notificationService.notify(request.userId, "Yêu cầu rút tiền bị từ chối", `Lý do: ${adminNote || "Không xác định"}`, "WALLET");
      await emailService.sendPayoutStatus(request.user.email!, Number(request.amount), "REJECTED", adminNote);
    }

    revalidatePath("/(admin)/finance/payouts");
    revalidatePath("/account");
    return { success: true };
  });
}

import { prisma } from "../../infrastructure/database/client";
import { Prisma } from "@prisma/client";
import { ICommissionService, IAuditService } from "../interfaces/services";
import { LedgerService } from "./LedgerService";

export class CommissionService implements ICommissionService {
  private rates = [0.10, 0.05, 0.02]; // Level 1, 2, 3

  constructor(
    private auditService?: IAuditService,
    private ledgerService?: LedgerService
  ) {}

  /**
   * Calculates and records commissions for all eligible uplines of the order's owner.
   */
  async calculateCommissions(orderId: string, tx: Prisma.TransactionClient) {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { user: true },
    });

    if (!order) throw new Error("Order not found");

    let currentUplineId = order.user.uplineId;
    let level = 0;

    while (currentUplineId && level < this.rates.length) {
      const rate = this.rates[level];
      const commissionAmount = new Prisma.Decimal(order.finalAmount).mul(rate);

      // 1. Create Commission Record
      const comm = await tx.commission.create({
        data: {
          orderId,
          userId: currentUplineId,
          amount: commissionAmount,
          level: level + 1,
          status: "PENDING",
        },
      });

      // 2. Update User's Pending Balance via Ledger
      if (this.ledgerService) {
        await this.ledgerService.record(
          currentUplineId,
          commissionAmount,
          "CREDIT",
          `Hoa hồng tạm tính (Level ${level + 1}) cho đơn hàng #${order.orderNumber}`,
          { relatedEntity: comm.id, isPending: true, tx }
        );
      } else {
        await tx.user.update({
          where: { id: currentUplineId },
          data: { pendingBalance: { increment: commissionAmount } },
        });
      }

      // 3. Move up the tree
      const upline = await tx.user.findUnique({
        where: { id: currentUplineId },
        select: { uplineId: true },
      });
      currentUplineId = upline?.uplineId || null;
      level++;
    }
  }

  /**
   * Releases commissions from PENDING to COMPLETED and adds to main balance.
   */
  async releaseCommissions(orderId: string, tx: Prisma.TransactionClient) {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    const commissions = await tx.commission.findMany({
      where: { orderId, status: "PENDING" },
    });

    for (const comm of commissions) {
      // 1. Update Commission Status
      await tx.commission.update({
        where: { id: comm.id },
        data: { status: "COMPLETED" },
      });

      // 2. Move pending to active balance via Ledger
      if (this.ledgerService) {
        await this.ledgerService.releasePending(
          comm.userId,
          comm.amount,
          `Phát hành hoa hồng cho đơn hàng #${order?.orderNumber || orderId}`,
          comm.id,
          tx
        );
      } else {
        await tx.user.update({
          where: { id: comm.userId },
          data: {
            pendingBalance: { decrement: comm.amount },
            balance: { increment: comm.amount },
          },
        });
        await tx.ledgerEntry.create({
          data: {
            userId: comm.userId,
            amount: comm.amount,
            type: "CREDIT",
            balanceAfter: 0,
            reason: `Phát hành hoa hồng cho đơn hàng #${orderId}`,
            relatedEntity: comm.id,
          },
        });
      }
    }
  }

  /**
   * Reverses commissions for a refunded or cancelled order.
   */
  async clawbackCommissions(orderId: string, tx: Prisma.TransactionClient) {
    const commissions = await tx.commission.findMany({
      where: { orderId, status: { in: ["PENDING", "COMPLETED"] } },
    });

    for (const comm of commissions) {
      // Reverse balance via Ledger
      if (this.ledgerService) {
        await this.ledgerService.record(
          comm.userId,
          comm.amount,
          "DEBIT",
          `Thu hồi hoa hồng do hoàn đơn: #${orderId}`,
          { 
            relatedEntity: comm.id, 
            isPending: comm.status === "PENDING",
            tx 
          }
        );
      } else {
        if (comm.status === "PENDING") {
          await tx.user.update({
            where: { id: comm.userId },
            data: { pendingBalance: { decrement: comm.amount } },
          });
        } else if (comm.status === "COMPLETED") {
          await tx.user.update({
            where: { id: comm.userId },
            data: { balance: { decrement: comm.amount } },
          });
        }
      }

      await tx.commission.update({
        where: { id: comm.id },
        data: { status: "CANCELLED" },
      });

      if (this.auditService) {
        await this.auditService.logAction(
          comm.userId,
          "COMMISSION_CLAWBACK",
          "Commission",
          comm.id,
          { amount: Number(comm.amount), orderId, prevStatus: comm.status }
        );
      }
    }
  }
}

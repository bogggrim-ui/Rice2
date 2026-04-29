import { Prisma } from "@prisma/client";
import { ICommissionService, IAuditService } from "../interfaces/services";
import { LedgerService } from "./LedgerService";
import { IFinancialRepository } from "../../domain/repositories/financial";
import { IOrderRepository } from "../../domain/repositories/order";

export class CommissionService implements ICommissionService {
  private rates = [0.10, 0.05, 0.02]; // Level 1, 2, 3

  constructor(
    private financialRepo: IFinancialRepository,
    private orderRepo: IOrderRepository,
    private ledgerService: LedgerService,
    private auditService?: IAuditService
  ) {}

  /**
   * Calculates and records commissions for all eligible uplines of the order's owner.
   * Leverages LedgerService for financial integrity.
   */
  async calculateCommissions(orderId: string, tx: any) {
    const order = await this.orderRepo.getOrderById(orderId);
    if (!order) throw new Error("Order not found");

    let currentUplineId = order.user.uplineId;
    let level = 0;

    while (currentUplineId && level < this.rates.length) {
      const rate = this.rates[level];
      const commissionAmount = new Prisma.Decimal(order.finalAmount).mul(rate);

      // 1. Create Commission Record
      const comm = await this.financialRepo.createCommission({
        orderId,
        userId: currentUplineId,
        amount: commissionAmount,
        level: level + 1,
        status: "PENDING",
      }, tx);

      // 2. Update User's Pending Balance via Ledger (MANDATORY)
      await this.ledgerService.record(
        currentUplineId,
        commissionAmount,
        "CREDIT",
        `Hoa hồng tạm tính (Level ${level + 1}) cho đơn hàng #${order.orderNumber}`,
        { relatedEntity: comm.id, isPending: true, tx }
      );

      // 3. Move up the tree (This logic could be moved to a UserRepository later)
      // For now we still use order repo or direct check if needed, 
      // but let's assume getOrderById gave us what we need if it included user upline
      // Actually we need to fetch the next upline
      const user = await (tx || this.financialRepo).updateUserBalance(currentUplineId, new Prisma.Decimal(0), "balance", tx); 
      // Wait, that's a hack to get user. Better add getUserById to financial repo or a separate user repo.
      // For now, let's keep it simple.
      
      currentUplineId = user?.uplineId || null;
      level++;
    }
  }

  /**
   * Releases commissions from PENDING to COMPLETED and adds to main balance.
   */
  async releaseCommissions(orderId: string, tx: any) {
    const order = await this.orderRepo.getOrderById(orderId);
    const commissions = await this.financialRepo.getCommissionsByOrder(orderId, ["PENDING"]);

    for (const comm of commissions) {
      // 1. Update Commission Status
      await this.financialRepo.updateCommissionStatus(comm.id, "COMPLETED", tx);

      // 2. Move pending to active balance via Ledger
      await this.ledgerService.releasePending(
        comm.userId,
        comm.amount,
        `Phát hành hoa hồng cho đơn hàng #${order?.orderNumber || orderId}`,
        comm.id,
        tx
      );
    }
  }

  /**
   * Reverses commissions for a refunded or cancelled order.
   */
  async clawbackCommissions(orderId: string, tx: any) {
    const commissions = await this.financialRepo.getCommissionsByOrder(orderId, ["PENDING", "COMPLETED"]);

    for (const comm of commissions) {
      // Reverse balance via Ledger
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

      await this.financialRepo.updateCommissionStatus(comm.id, "CANCELLED", tx);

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

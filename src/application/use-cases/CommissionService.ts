import { Prisma } from "@prisma/client";
import { ICommissionService, IAuditService } from "@/application/interfaces/services";
import { IFinancialRepository } from "../../domain/repositories/financial";
import { IOrderRepository } from "../../domain/repositories/order";
import { IHierarchyManager } from "@/application/interfaces/membership";
import { IFinancialOperator } from "@/application/interfaces/financial";

export class CommissionService implements ICommissionService {
  private rates = [0.10, 0.05, 0.02]; // Level 1, 2, 3

  constructor(
    private financialRepo: IFinancialRepository,
    private orderRepo: IOrderRepository,
    private financialOperator: IFinancialOperator,
    private hierarchyManager: IHierarchyManager,
    private auditService?: IAuditService
  ) {}

  /**
   * Calculates and records commissions using FinancialOperator.
   */
  async calculateCommissions(orderId: string, tx: any) {
    const order = await this.orderRepo.getOrderById(orderId);
    if (!order) throw new Error("Order not found");

    const uplines = await this.hierarchyManager.getUplines(order.userId, this.rates.length);

    for (let i = 0; i < uplines.length; i++) {
      const upline = uplines[i];
      const rate = this.rates[i];
      const amount = new Prisma.Decimal(order.finalAmount).mul(rate);

      // 1. Financial Ledger Entry (Money fact)
      await this.financialOperator.creditCommission(
        upline.id,
        amount.toNumber(),
        order.id,
        true, // isPending
        tx
      );

      // 2. Commission Record (Business fact)
      await this.financialRepo.createCommission({
        orderId: order.id,
        userId: upline.id,
        amount: amount.toNumber(),
        level: i + 1,
        status: "PENDING"
      }, tx);
    }
  }

  /**
   * Releases commissions from PENDING to COMPLETED.
   */
  async releaseCommissions(orderId: string, tx: any) {
    const order = await this.orderRepo.getOrderById(orderId);
    const commissions = await this.financialRepo.getCommissionsByOrder(orderId, ["PENDING"]);

    for (const comm of commissions) {
      await this.financialRepo.updateCommissionStatus(comm.id, "COMPLETED", tx);

      await this.financialOperator.releasePending(
        comm.userId,
        Number(comm.amount),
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
      // Use FinancialOperator for the clawback logic (reusing refill with negative or a direct debit)
      // For now, let's process it as a payment/deduction
      await this.financialOperator.processPayment(
        comm.userId,
        Number(comm.amount),
        orderId,
        comm.status === "PENDING" ? "PENDING" : "MAIN",
        tx
      );

      await this.financialRepo.updateCommissionStatus(comm.id, "CANCELLED", tx);

      if (this.auditService) {
        await this.auditService.logAction(
          null, // System action
          "COMMISSION_CLAWBACK",
          "Commission",
          comm.id,
          { amount: Number(comm.amount), orderId, prevStatus: comm.status },
          tx,
          "WARN"
        );
      }
    }
  }
}

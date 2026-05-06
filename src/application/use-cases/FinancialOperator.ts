import { IFinancialOperator } from "@/application/interfaces/financial";
import { LedgerService } from "./LedgerService";
import { IAuditService } from "@/application/interfaces/services";

export class FinancialOperator implements IFinancialOperator {
  constructor(
    private ledgerService: LedgerService,
    private auditService: IAuditService
  ) {}

  async creditCommission(userId: string, amount: number, orderId: string, isPending: boolean, tx?: any): Promise<void> {
    await this.ledgerService.record(userId, amount, "CREDIT", `Hoa hồng cho đơn hàng #${orderId}`, {
      relatedEntity: orderId,
      isPending,
      tx
    });
  }

  async releasePending(userId: string, amount: number, description: string, commissionId: string, tx?: any): Promise<void> {
    await this.ledgerService.releasePending(userId, amount, description, commissionId, tx);
  }

  async processPayment(userId: string, amount: number, orderId: string, source: "MAIN" | "PENDING", tx?: any): Promise<void> {
    await this.ledgerService.record(userId, amount, "DEBIT", `Thanh toán cho đơn hàng #${orderId}`, {
      relatedEntity: orderId,
      isPending: source === "PENDING",
      tx
    });
  }
}

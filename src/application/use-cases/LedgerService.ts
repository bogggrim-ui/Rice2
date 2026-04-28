import { prisma } from "../../infrastructure/database/client";
import { Prisma } from "@prisma/client";
import { IAuditService } from "../interfaces/services";

export type LedgerTransactionType = "CREDIT" | "DEBIT";

export class LedgerService {
  constructor(private auditService: IAuditService) {}

  /**
   * Records a financial transaction, updates balance, and logs audit info.
   * Deep Module: Handles balance logic, ledgering, and auditing in one call.
   */
  async record(
    userId: string,
    amount: number | Prisma.Decimal,
    type: LedgerTransactionType,
    reason: string,
    options: {
      relatedEntity?: string,
      isPending?: boolean,
      isDebt?: boolean,
      tx?: Prisma.TransactionClient
    } = {}
  ) {
    const client = options.tx || prisma;
    const decimalAmount = new Prisma.Decimal(amount.toString());

    return await (client as any).$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Update User Balance or Debt
      let balanceField: string;
      if (options.isDebt) {
        balanceField = "currentDebt";
      } else {
        balanceField = options.isPending ? "pendingBalance" : "balance";
      }
      
      const user = await tx.user.update({
        where: { id: userId },
        data: {
          [balanceField]: type === "CREDIT" 
            ? { increment: decimalAmount } 
            : { decrement: decimalAmount }
        }
      });

      // 2. Create Ledger Entry
      const entry = await tx.ledgerEntry.create({
        data: {
          userId,
          amount: decimalAmount,
          type,
          balanceAfter: user.balance, // This might be stale if multiple updates happen, but it's a snapshot
          reason,
          relatedEntity: options.relatedEntity,
        }
      });

      // 3. Audit Log
      await this.auditService.logAction(
        "SYSTEM",
        type === "CREDIT" ? "BALANCE_CREDITED" : "BALANCE_DEBITED",
        "User",
        userId,
        { amount: Number(decimalAmount), reason, isPending: options.isPending, ledgerId: entry.id }
      );

      return entry;
    });
  }

  /**
   * Special case for moving money from PENDING to ACTIVE
   */
  async releasePending(
    userId: string,
    amount: number | Prisma.Decimal,
    reason: string,
    relatedEntity: string,
    tx: Prisma.TransactionClient
  ) {
    const decimalAmount = new Prisma.Decimal(amount.toString());

    // 1. Decrement Pending
    await tx.user.update({
      where: { id: userId },
      data: { pendingBalance: { decrement: decimalAmount } }
    });

    // 2. Increment Active + Record Ledger + Audit
    return this.record(userId, decimalAmount, "CREDIT", reason, { relatedEntity, tx });
  }
}

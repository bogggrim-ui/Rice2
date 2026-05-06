import { Prisma } from "../../infrastructure/database/prisma-types";
import { IAuditService } from "@/application/interfaces/services";
import { IFinancialRepository } from "../../domain/repositories/financial";

export type LedgerTransactionType = "CREDIT" | "DEBIT";

export class LedgerService {
  constructor(
    private financialRepo: IFinancialRepository,
    private auditService: IAuditService
  ) {}

  /**
   * Records a financial transaction, updates balance, and logs audit info.
   * LEDGER-FIRST: The LedgerEntry is the primary fact.
   */
  async record(
    userId: string,
    amount: number | any,
    type: LedgerTransactionType,
    reason: string,
    options: {
      relatedEntity?: string,
      isPending?: boolean,
      isDebt?: boolean,
      tx?: any
    } = {}
  ) {
    const decimalAmount = new Prisma.Decimal(amount.toString());

    // 1. Create Ledger Entry FIRST (The Fact)
    // We'll update balanceAfter after we get the new balance
    const entry = await this.financialRepo.createLedgerEntry({
      userId,
      amount: decimalAmount,
      type,
      balanceAfter: new Prisma.Decimal(0), // Placeholder
      reason,
      relatedEntity: options.relatedEntity,
    }, options.tx);

    // 2. Update User Balance Snapshot
    let balanceField: 'balance' | 'pendingBalance' | 'currentDebt';
    if (options.isDebt) {
      balanceField = "currentDebt";
    } else {
      balanceField = options.isPending ? "pendingBalance" : "balance";
    }
    
    const user = await this.financialRepo.updateUserBalance(
      userId, 
      type === "CREDIT" ? decimalAmount : decimalAmount.neg(), 
      balanceField, 
      options.tx
    );

    // 3. Update the entry with the actual balanceAfter (Snapshot)
    await this.financialRepo.updateLedgerEntry(entry.id, {
      balanceAfter: user.balance
    }, options.tx);

    // 4. Audit Log
    await this.auditService.logAction(
      "SYSTEM",
      type === "CREDIT" ? "BALANCE_CREDITED" : "BALANCE_DEBITED",
      "User",
      userId,
      { amount: Number(decimalAmount), reason, isPending: options.isPending, ledgerId: entry.id }
    );

    return { ...entry, balanceAfter: user.balance };
  }

  /**
   * SELF-HEALING: Reconstructs a user's balance from their ledger history.
   */
  async reconstructBalance(userId: string, tx?: any) {
    const entries = await this.financialRepo.getLedgerEntries(userId, tx);
    
    const actualBalance = entries.reduce((acc, entry) => {
      return entry.type === "CREDIT" ? acc.add(entry.amount) : acc.sub(entry.amount);
    }, new Prisma.Decimal(0));

    // Fix the snapshot
    await this.financialRepo.setUserBalance(userId, actualBalance, tx);
    
    return actualBalance;
  }

  /**
   * Special case for moving money from PENDING to ACTIVE
   */
  async releasePending(
    userId: string,
    amount: number | any,
    reason: string,
    relatedEntity: string,
    tx: any
  ) {
    const decimalAmount = new Prisma.Decimal(amount.toString());

    // 1. Decrement Pending
    await this.financialRepo.updateUserBalance(userId, decimalAmount.neg(), "pendingBalance", tx);

    // 2. Increment Active + Record Ledger + Audit
    return this.record(userId, decimalAmount, "CREDIT", reason, { relatedEntity, tx });
  }
}

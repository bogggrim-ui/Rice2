export interface IFinancialRepository {
  // Balance Management
  updateUserBalance(userId: string, delta: any, field: 'balance' | 'pendingBalance' | 'currentDebt', tx?: any): Promise<any>;
  setUserBalance(userId: string, amount: any, tx?: any): Promise<any>;
  
  // Ledger
  createLedgerEntry(data: {
    userId: string;
    amount: any;
    type: "CREDIT" | "DEBIT";
    balanceAfter: any;
    reason: string;
    relatedEntity?: string;
  }, tx?: any): Promise<any>;
  updateLedgerEntry(id: string, data: any, tx?: any): Promise<any>;
  getLedgerEntries(userId: string, tx?: any): Promise<any[]>;

  // Commissions
  createCommission(data: {
    orderId: string;
    userId: string;
    amount: any;
    level: number;
    status: string;
  }, tx?: any): Promise<any>;
  
  getCommissionsByOrder(orderId: string, status?: string[]): Promise<any[]>;
  updateCommissionStatus(commId: string, status: string, tx?: any): Promise<any>;
}

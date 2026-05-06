export interface IFinancialOperator {
  creditCommission(userId: string, amount: number, orderId: string, isPending: boolean, tx?: any): Promise<void>;
  releasePending(userId: string, amount: number, description: string, commissionId: string, tx?: any): Promise<void>;
  processPayment(userId: string, amount: number, orderId: string, source: "MAIN" | "PENDING", tx?: any): Promise<void>;
}

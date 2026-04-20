export class TaxService {
  /**
   * CALCULATE PIT (Thuế TNCN):
   * According to Vietnam law:
   * - If the payout amount >= 2,000,000 VND, deduct 10% PIT.
   * - Otherwise, 0% deduction.
   */
  calculateTaxDeduction(amount: number): number {
    const THRESHOLD = 2000000;
    const TAX_RATE = 0.1;

    if (amount >= THRESHOLD) {
      return Math.round(amount * TAX_RATE);
    }

    return 0;
  }

  /**
   * Get formatted description for the ledger.
   */
  getTaxDescription(amount: number, tax: number): string {
    if (tax > 0) {
      return `Khấu trừ 10% thuế TNCN cho khoản chi trả ${amount.toLocaleString()}đ`;
    }
    return "Không phát sinh thuế TNCN (dưới 2,000,000đ)";
  }

  /**
   * Get stats for Admin Tax Dashboard
   */
  async getTaxWithheldStats() {
    const { prisma } = await import("../../infrastructure/database/client");
    const result = await prisma.ledgerEntry.aggregate({
      where: {
        relatedEntity: "TAX_WH"
      },
      _sum: { amount: true }
    });

    return {
      totalTaxWithheld: Number(result._sum.amount || 0)
    };
  }

  /**
   * Get detailed history of tax deductions
   */
  async getTaxLedger() {
    const { prisma } = await import("../../infrastructure/database/client");
    return prisma.ledgerEntry.findMany({
      where: {
        relatedEntity: "TAX_WH"
      },
      include: {
        user: {
          select: { name: true, email: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }
}

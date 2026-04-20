import { prisma } from "../../infrastructure/database/client";

export class TaxService {
  private readonly TNCN_RATE = 0.1; // 10%
  private readonly TAX_THRESHOLD = 2000000; // 2.000.000 VNĐ

  /**
   * Calculate tax for a given payout amount
   */
  calculateTax(amount: number): number {
    if (amount >= this.TAX_THRESHOLD) {
      return Math.floor(amount * this.TNCN_RATE);
    }
    return 0;
  }

  /**
   * Get total tax withheld for Admin display
   */
  async getTaxWithheldStats() {
    const totalTax = await prisma.ledgerEntry.aggregate({
      _sum: { amount: true },
      where: { reason: { contains: "Thuế TNCN" } }
    });

    return {
      totalTaxWithheld: Number(totalTax._sum.amount || 0)
    };
  }

  /**
   * Get detailed tax ledger
   */
  async getTaxLedger() {
    return prisma.ledgerEntry.findMany({
      where: { reason: { contains: "Thuế TNCN" } },
      include: { user: true },
      orderBy: { createdAt: "desc" }
    });
  }
}

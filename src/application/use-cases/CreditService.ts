import { prisma } from "../../infrastructure/database/client";

export class CreditService {
  /**
   * Check if an agency has sufficient credit for a new stock import
   */
  async checkCredit(agencyId: string, amount: number) {
    const agency = await prisma.user.findUnique({
      where: { id: agencyId },
      select: { role: true, creditLimit: true, currentDebt: true }
    });

    if (!agency || agency.role !== "AGENCY") {
      throw new Error("Người dùng không phải là Đại lý");
    }

    const projectedDebt = Number(agency.currentDebt) + amount;
    if (projectedDebt > Number(agency.creditLimit)) {
      return { 
        allowed: false, 
        remaining: Number(agency.creditLimit) - Number(agency.currentDebt),
        debt: Number(agency.currentDebt),
        limit: Number(agency.creditLimit)
      };
    }

    return { allowed: true, remaining: Number(agency.creditLimit) - projectedDebt };
  }

  /**
   * Update agency debt (increment for stock import, decrement for repayment)
   */
  async updateDebt(agencyId: string, amount: number, type: "INCREMENT" | "DECREMENT") {
    return prisma.user.update({
      where: { id: agencyId },
      data: {
        currentDebt: type === "INCREMENT" 
          ? { increment: amount } 
          : { decrement: amount }
      }
    });
  }

  /**
   * Get agencies with debt overview for Admin
   */
  async getAgenciesDebtOverview() {
    return prisma.user.findMany({
      where: { role: "AGENCY" },
      select: {
        id: true,
        name: true,
        creditLimit: true,
        currentDebt: true,
        kycStatus: true
      },
      orderBy: { currentDebt: "desc" }
    });
  }
}

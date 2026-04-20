import { prisma } from "../../infrastructure/database/client";

export class OnboardingService {
  /**
   * Generates a unique 8-character referral code for a user.
   */
  async generateReferralCode(userId: string): Promise<string> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user?.referralCode) return user.referralCode;

    // Logic: 4 chars from name + 4 random digits
    const prefix = (user?.name || "RICE").substring(0, 4).toUpperCase();
    const random = Math.floor(1000 + Math.random() * 9000);
    const code = `${prefix}${random}`;

    await prisma.user.update({
      where: { id: userId },
      data: { referralCode: code },
    });

    return code;
  }

  /**
   * Registers a new user or updates an existing one with an upline via referral code.
   */
  async registerWithReferral(userId: string, code: string) {
    const upline = await prisma.user.findUnique({
      where: { referralCode: code },
    });

    if (!upline) {
      throw new Error("Mã giới thiệu không hợp lệ");
    }

    // Update the user's upline
    await prisma.user.update({
      where: { id: userId },
      data: { uplineId: upline.id },
    });

    return upline;
  }

  /**
   * Submits KYC info for verification.
   */
  async submitKyc(userId: string, kycIdNumber: string, phone: string) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        kycIdNumber,
        phone,
        kycStatus: "PENDING",
      },
    });
  }

  /**
   * Admin approves KYC and potentially upgrades role.
   */
  async approveKyc(userId: string, newRole?: "PARTNER" | "AGENCY") {
    return prisma.user.update({
      where: { id: userId },
      data: {
        kycStatus: "VERIFIED",
        role: newRole || undefined,
      },
    });
  }

  async getPendingKyc() {
    return prisma.user.findMany({
      where: { kycStatus: "PENDING" },
      orderBy: { createdAt: "asc" },
    });
  }
}

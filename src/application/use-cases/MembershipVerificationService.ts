import {
  AdminGrantEventType,
  MemberVerificationReviewDecision,
  MemberVerificationStatus,
  Role,
  VerificationRiskLevel,
} from "@prisma/client";
import { prisma } from "@/infrastructure/database/client";

/**
 * Owner-gated membership verification and platform ADMIN grant/revoke.
 * Admin ops (marketplace, disputes) stay outside this service.
 */
export class MembershipVerificationService {
  async submitVerificationRequest(userId: string, notes?: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error("User not found");
    if (user.role === Role.OWNER) throw new Error("Owner cannot submit verification");

    return prisma.$transaction(async (tx) => {
      const profile = await tx.memberVerificationProfile.upsert({
        where: { userId },
        create: {
          userId,
          status: MemberVerificationStatus.PENDING_VERIFICATION,
          submittedAt: new Date(),
          notes: notes ?? null,
          riskLevel: VerificationRiskLevel.LOW,
          riskScore: 0,
        },
        update: {
          status: MemberVerificationStatus.PENDING_VERIFICATION,
          submittedAt: new Date(),
          notes: notes ?? undefined,
        },
      });

      await tx.user.update({
        where: { id: userId },
        data: {
          memberVerificationStatus: MemberVerificationStatus.PENDING_VERIFICATION,
        },
      });

      return profile;
    });
  }

  async ownerReviewProfile(
    ownerId: string,
    profileId: string,
    decision: MemberVerificationReviewDecision,
    opts?: { reasonCode?: string; reasonText?: string; snapshotJson?: object }
  ) {
    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner || owner.role !== Role.OWNER) throw new Error("Only OWNER can review");

    const profile = await prisma.memberVerificationProfile.findUnique({
      where: { id: profileId },
      include: { user: true },
    });
    if (!profile) throw new Error("Profile not found");

    return prisma.$transaction(async (tx) => {
      await tx.memberVerificationReview.create({
        data: {
          profileId,
          reviewedById: ownerId,
          decision,
          reasonCode: opts?.reasonCode,
          reasonText: opts?.reasonText,
          snapshotJson: opts?.snapshotJson as object | undefined,
        },
      });

      let nextStatus: MemberVerificationStatus = profile.status;
      let riskLevel = profile.riskLevel;

      if (decision === MemberVerificationReviewDecision.VERIFY) {
        nextStatus = MemberVerificationStatus.VERIFIED;
      } else if (decision === MemberVerificationReviewDecision.REJECT) {
        nextStatus = MemberVerificationStatus.REJECTED;
      } else if (decision === MemberVerificationReviewDecision.SUSPEND) {
        nextStatus = MemberVerificationStatus.SUSPENDED;
        riskLevel = VerificationRiskLevel.HIGH;
      } else if (decision === MemberVerificationReviewDecision.REQUEST_RECHECK) {
        nextStatus = MemberVerificationStatus.PENDING_VERIFICATION;
      }

      const now = new Date();
      await tx.memberVerificationProfile.update({
        where: { id: profileId },
        data: {
          status: nextStatus,
          riskLevel,
          verifiedAt: decision === MemberVerificationReviewDecision.VERIFY ? now : undefined,
          verifiedById:
            decision === MemberVerificationReviewDecision.VERIFY ? ownerId : undefined,
          rejectedAt: decision === MemberVerificationReviewDecision.REJECT ? now : undefined,
          rejectedById:
            decision === MemberVerificationReviewDecision.REJECT ? ownerId : undefined,
          rejectionReason: opts?.reasonText ?? undefined,
        },
      });

      await tx.user.update({
        where: { id: profile.userId },
        data: {
          memberVerificationStatus: nextStatus,
          verificationRiskLevel: riskLevel,
        },
      });

      return tx.memberVerificationProfile.findUnique({ where: { id: profileId } });
    });
  }

  async ownerGrantAdmin(ownerId: string, targetUserId: string, reason?: string) {
    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner || owner.role !== Role.OWNER) throw new Error("Only OWNER can grant admin");

    const target = await prisma.user.findUnique({ where: { id: targetUserId } });
    if (!target) throw new Error("User not found");
    if (target.role === Role.OWNER) throw new Error("Cannot change OWNER role");
    if (target.memberVerificationStatus !== MemberVerificationStatus.VERIFIED) {
      throw new Error("User must be VERIFIED before ADMIN grant");
    }

    return prisma.$transaction(async (tx) => {
      const previousRole = target.role;

      await tx.user.update({
        where: { id: targetUserId },
        data: {
          role: Role.ADMIN,
          roleBeforeAdmin: previousRole,
          isAdminGranted: true,
          adminGrantedAt: new Date(),
          adminGrantedById: ownerId,
          adminRevokedAt: null,
          adminRevokedById: null,
          memberVerificationStatus: MemberVerificationStatus.ADMIN_GRANTED,
          status: "APPROVED",
        },
      });

      await tx.adminGrantEvent.create({
        data: {
          userId: targetUserId,
          grantedByOwnerId: ownerId,
          eventType: AdminGrantEventType.GRANT,
          reason: reason ?? "owner_grant_admin",
        },
      });

      return tx.user.findUnique({ where: { id: targetUserId } });
    });
  }

  async ownerRevokeAdmin(ownerId: string, targetUserId: string, reason?: string) {
    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner || owner.role !== Role.OWNER) throw new Error("Only OWNER can revoke admin");

    const target = await prisma.user.findUnique({ where: { id: targetUserId } });
    if (!target) throw new Error("User not found");
    if (target.role !== Role.ADMIN || !target.isAdminGranted) {
      throw new Error("Target is not a granted admin");
    }

    const restoreRole = target.roleBeforeAdmin ?? Role.CUSTOMER;

    return prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: targetUserId },
        data: {
          role: restoreRole,
          isAdminGranted: false,
          adminRevokedAt: new Date(),
          adminRevokedById: ownerId,
          memberVerificationStatus: MemberVerificationStatus.VERIFIED,
        },
      });

      await tx.adminGrantEvent.create({
        data: {
          userId: targetUserId,
          revokedByOwnerId: ownerId,
          eventType: AdminGrantEventType.REVOKE,
          reason: reason ?? "owner_revoke_admin",
        },
      });

      return tx.user.findUnique({ where: { id: targetUserId } });
    });
  }

  async listPendingProfiles() {
    return prisma.memberVerificationProfile.findMany({
      where: { status: MemberVerificationStatus.PENDING_VERIFICATION },
      orderBy: { submittedAt: "asc" },
      include: { user: { select: { id: true, name: true, email: true, phone: true, role: true } } },
    });
  }
}

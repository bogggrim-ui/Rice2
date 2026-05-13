import { prisma } from "@/infrastructure/database/client";
import { EscrowStatus, RiskSignalSeverity } from "@prisma/client";

/** Escrow + idempotency helpers for finance-risk controls (v1). */
export class FinancialRiskService {
  async ensureIdempotency(scope: string, key: string, responseJson?: object) {
    const existing = await prisma.idempotencyRecord.findUnique({
      where: { scope_key: { scope, key } },
    });
    if (existing) return { hit: true as const, record: existing };

    const record = await prisma.idempotencyRecord.create({
      data: {
        scope,
        key,
        responseJson: responseJson as object | undefined,
      },
    });
    return { hit: false as const, record };
  }

  async createEscrowForOrder(orderId: string, amount: number, idempotencyKey?: string) {
    return prisma.escrowHold.create({
      data: {
        orderId,
        amount,
        status: EscrowStatus.HELD,
        idempotencyKey: idempotencyKey ?? undefined,
      },
    });
  }

  async releaseEscrow(escrowId: string) {
    return prisma.escrowHold.update({
      where: { id: escrowId },
      data: { status: EscrowStatus.RELEASED, releasedAt: new Date() },
    });
  }

  async logRiskSignal(input: {
    userId?: string;
    orderId?: string;
    signalType: string;
    severity?: RiskSignalSeverity;
    score?: number;
    metadata?: object;
  }) {
    return prisma.riskSignalEvent.create({
      data: {
        userId: input.userId,
        orderId: input.orderId,
        signalType: input.signalType,
        severity: input.severity ?? RiskSignalSeverity.INFO,
        score: input.score ?? 0,
        metadata: input.metadata as object | undefined,
      },
    });
  }
}

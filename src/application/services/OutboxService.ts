import { prisma } from "../../infrastructure/database/client";

export type OutboxAction = 
  | "SEND_NOTIFICATION" 
  | "SEND_EMAIL" 
  | "PROCESS_COMMISSION" 
  | "LOG_ANALYTICS";

export class OutboxService {
  /**
   * Records a task to be processed later.
   * Should be called within a Prisma transaction.
   */
  async queue(action: OutboxAction, payload: any, tx?: any) {
    const client = tx || prisma;
    
    return await client.outboxEntry.create({
      data: {
        action,
        payload: payload as any,
        status: "PENDING",
      },
    });
  }

  /**
   * Utility to process a single entry (to be used by a background worker)
   */
  async markCompleted(id: string) {
    return await prisma.outboxEntry.update({
      where: { id },
      data: {
        status: "COMPLETED",
        processedAt: new Date(),
      },
    });
  }

  async markFailed(id: string, error: string) {
    return await prisma.outboxEntry.update({
      where: { id },
      data: {
        status: "FAILED",
        lastError: error,
        attempts: { increment: 1 },
      },
    });
  }
}

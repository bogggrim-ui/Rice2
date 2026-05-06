export interface AllocationStep {
  batchId: string;
  quantity: number;
}

export interface AllocationPlan {
  steps: AllocationStep[];
  isComplete: boolean;
}

/**
 * DEEP MODULE: BatchAllocator
 * Logic for calculating optimal batch selection based on strategy (FEFO/FIFO).
 */
export class BatchAllocator {
  calculatePlan(
    items: { productId: string; quantity: number }[],
    allCandidateBatches: any[],
    strategy: "FEFO" | "FIFO" = "FEFO"
  ): AllocationPlan {
    const steps: AllocationStep[] = [];
    let isComplete = true;

    for (const item of items) {
      let needed = item.quantity;
      const productBatches = allCandidateBatches
        .filter(b => b.productId === item.productId)
        .sort((a, b) => {
          if (strategy === "FEFO") {
            return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
          }
          return new Date(a.receivedAt).getTime() - new Date(b.receivedAt).getTime();
        });

      for (const batch of productBatches) {
        if (needed <= 0) break;
        const take = Math.min(batch.quantity, needed);
        if (take > 0) {
          steps.push({ batchId: batch.id, quantity: take });
          needed -= take;
        }
      }

      if (needed > 0) isComplete = false;
    }

    return { steps, isComplete };
  }
}

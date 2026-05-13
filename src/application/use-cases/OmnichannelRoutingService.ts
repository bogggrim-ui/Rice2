import { Order, SalesChannel } from "@prisma/client";

/**
 * Channel orchestration: maps business channel to fulfillment/payment policies.
 * FulfillmentService / OrderStateMachine can consult this for routing rules.
 */
export class OmnichannelRoutingService {
  resolveFulfillmentMode(order: Pick<Order, "channel">): "immediate_retail" | "scheduled_wholesale" | "marketplace_contract" {
    switch (order.channel) {
      case SalesChannel.WHOLESALE:
        return "scheduled_wholesale";
      case SalesChannel.MARKETPLACE_B2B:
        return "marketplace_contract";
      case SalesChannel.RETAIL:
      default:
        return "immediate_retail";
    }
  }

  defaultReservationTtlMs(channel: SalesChannel): number {
    if (channel === SalesChannel.MARKETPLACE_B2B) return 60 * 60 * 1000;
    return 15 * 60 * 1000;
  }
}

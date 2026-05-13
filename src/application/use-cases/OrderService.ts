import { 
  ICommissionService, 
  IAuditService, 
  INotificationService 
} from "@/application/interfaces/services";
import { FulfillmentService } from "./FulfillmentService";
import { IOrderRepository } from "../../domain/repositories/order";
import { IFinancialRepository } from "../../domain/repositories/financial";
import { IUnitOfWork } from "../../domain/interfaces/unit-of-work";
import { OutboxService } from "../services/OutboxService";
import { IOrderStateMachine } from "@/application/interfaces/order-lifecycle";
import { IPricingEngine } from "@/application/interfaces/pricing";

import { OrderStatus, SalesChannel } from "@prisma/client";
import { OmnichannelRoutingService } from "./OmnichannelRoutingService";

export class OrderService {
  private readonly omnichannelRouting = new OmnichannelRoutingService();

  constructor(
    private orderRepo: IOrderRepository,
    private financialRepo: IFinancialRepository,
    private unitOfWork: IUnitOfWork,
    private commissionService: ICommissionService,
    private fulfillmentService: FulfillmentService,
    private auditService: IAuditService,
    private notificationService: INotificationService,
    private outboxService: OutboxService,
    private stateMachine: IOrderStateMachine,
    private pricingEngine: IPricingEngine
  ) {}

  /**
   * Creates a draft order with SOFT RESERVATION.
   * Deep Pricing: Uses PricingEngine to handle wholesale tiers and negotiations.
   */
  async createOrder(
    userId: string, 
    items: { productId: string; quantity: number }[],
    shippingInfo?: { name: string; phone: string; address: string; lat?: number; lon?: number },
    channel: SalesChannel = SalesChannel.RETAIL
  ) {
    return this.unitOfWork.runInTransaction(async (tx) => {
      // 1. DEEP PRICING
      const pricing = await this.pricingEngine.calculateOrder(userId, items, tx);

      const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const ttlMs = this.omnichannelRouting.defaultReservationTtlMs(channel);
      const reservationExpiresAt = new Date(Date.now() + ttlMs);

      const order = await this.orderRepo.createOrder({
        orderNumber,
        userId,
        status: OrderStatus.DRAFT,
        channel,
        totalAmount: pricing.totalAmount,
        finalAmount: pricing.finalAmount,
        discount: pricing.totalDiscount,
        recipientName: shippingInfo?.name,
        recipientPhone: shippingInfo?.phone,
        shippingAddress: shippingInfo?.address,
        latitude: shippingInfo?.lat,
        longitude: shippingInfo?.lon,
        reservationExpiresAt,
        items: {
          create: items.map((item) => {
            const detail = pricing.items[item.productId];
            return {
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: detail.totalPrice / item.quantity,
              totalPrice: detail.totalPrice,
            };
          }),
        },
      }, tx);

      // 2. SOFT RESERVATION
      await this.fulfillmentService.reserveVirtual(items, tx);

      // 3. LOG & NOTIFY
      await this.auditService.withContext({ userId }).logAction(userId, "ORDER_CREATED", "Order", order.id, { total: pricing.finalAmount }, tx);

      return order;
    });
  }

  /**
   * DEEP TRANSITION: Delegate all logic and side-effects to OrderStateMachine.
   */
  async finalizeOrderPayment(orderId: string, actorId: string) {
    return this.stateMachine.transition(orderId, "PAY", actorId);
  }

  async startPayment(orderId: string, actorId: string) {
    return this.stateMachine.transition(orderId, "START_PAYMENT", actorId);
  }

  async cancelOrder(orderId: string, actorId: string) {
    return this.stateMachine.transition(orderId, "CANCEL", actorId);
  }

  async completeOrder(orderId: string, actorId: string) {
    return this.stateMachine.transition(orderId, "COMPLETE", actorId);
  }

  async shipOrder(orderId: string, actorId: string) {
    return this.stateMachine.transition(orderId, "SHIP", actorId);
  }

  async getActiveShipments() {
    return this.orderRepo.getActiveShipments();
  }

  async getOrderById(id: string) {
    return this.orderRepo.getOrderById(id);
  }

  async cleanupExpiredReservations(): Promise<number> {
    const now = new Date();
    const expiredOrders = await this.orderRepo.getOrdersWithExpiredReservations(now);
    
    let count = 0;
    for (const order of expiredOrders) {
      await this.unitOfWork.runInTransaction(async (tx) => {
        await this.fulfillmentService.release(order.id, order.items, tx);
        await this.orderRepo.updateOrderStatus(order.id, OrderStatus.CANCELLED, tx);
      });
      count++;
    }
    return count;
  }
}

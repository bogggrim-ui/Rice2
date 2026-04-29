import { Prisma } from "../../infrastructure/database/prisma-types";
import { 
  ICommissionService, 
  IAuditService, 
  INotificationService 
} from "../interfaces/services";
import { FulfillmentService } from "./FulfillmentService";
import { IOrderRepository } from "../../domain/repositories/order";
import { IFinancialRepository } from "../../domain/repositories/financial";
import { IUnitOfWork } from "../../domain/interfaces/unit-of-work";
import { OutboxService } from "../services/OutboxService";

export class OrderService {
  constructor(
    private orderRepo: IOrderRepository,
    private financialRepo: IFinancialRepository,
    private unitOfWork: IUnitOfWork,
    private commissionService: ICommissionService,
    private fulfillmentService: FulfillmentService,
    private auditService: IAuditService,
    private notificationService: INotificationService,
    private outboxService: OutboxService
  ) {}

  /**
   * Creates a draft order with SOFT RESERVATION.
   * High performance: Only touches Product virtual stock, not Batches.
   */
  async createOrder(
    userId: string, 
    items: { productId: string; quantity: number; price: number }[],
    shippingInfo?: { name: string; phone: string; address: string; lat?: number; lon?: number }
  ) {
    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return this.unitOfWork.runInTransaction(async (tx) => {
      const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const reservationExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

      const order = await this.orderRepo.createOrder({
        orderNumber,
        userId,
        status: "PENDING_PAYMENT",
        totalAmount,
        finalAmount: totalAmount,
        recipientName: shippingInfo?.name,
        recipientPhone: shippingInfo?.phone,
        shippingAddress: shippingInfo?.address,
        latitude: shippingInfo?.lat,
        longitude: shippingInfo?.lon,
        reservationExpiresAt,
        items: {
          create: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.price,
            totalPrice: item.price * item.quantity,
          })),
        },
      }, tx);

      // ADVANCED: Reserve Virtual Stock (Soft)
      await this.fulfillmentService.reserveVirtual(items, tx);

      // ASYNC: Queue Welcome Notification via Outbox
      await this.outboxService.queue("SEND_NOTIFICATION", {
        userId,
        title: "Đơn hàng đã được tạo",
        body: `Đơn hàng #${orderNumber} của bạn đang chờ thanh toán.`
      }, tx);

      return order;
    });
  }

  /**
   * ATOMIC: Process payment + Hard Allocation (Physical) + Commission.
   */
  async finalizeOrderPayment(orderId: string, referenceCode: string) {
    return this.unitOfWork.runInTransaction(async (tx) => {
      const order = await this.orderRepo.getOrderById(orderId);

      if (!order || order.status === "PAID" || order.status === "COMPLETED") {
        throw new Error("Đơn hàng không tồn tại hoặc đã được thanh toán");
      }

      // ADVANCED: Hard Allocation (Convert Virtual -> Physical)
      // We don't restore virtual here because allocatePhysical is the "Commit"
      // If we want to be precise, we could restore virtual then allocate physical, 
      // but keeping it simple: Virtual was just a guard.
      await this.fulfillmentService.allocatePhysical(
        orderId, 
        (order as any).items, 
        order.latitude && order.longitude ? { lat: Number(order.latitude), lon: Number(order.longitude) } : undefined,
        tx
      );

      // Update Order Status
      await this.orderRepo.updateOrderStatus(orderId, "PAID", tx);

      // ASYNC: Commissions and Notifications
      await this.outboxService.queue("PROCESS_COMMISSION", { orderId }, tx);
      await this.outboxService.queue("SEND_NOTIFICATION", {
        userId: order.userId,
        title: "Thanh toán thành công",
        body: `Cảm ơn bạn! Đơn hàng #${(order as any).orderNumber} đã được thanh toán.`
      }, tx);

      // Audit Log
      await this.auditService.logAction(
        order.userId,
        "PAYMENT_FINALIZED",
        "ORDER",
        orderId,
        { amount: Number(order.finalAmount), ref: referenceCode }
      );

      return order;
    });
  }

  async cancelOrder(orderId: string, userId?: string) {
    return this.unitOfWork.runInTransaction(async (tx) => {
      const order = await this.orderRepo.getOrderById(orderId);
      if (!order) throw new Error("Order not found");

      const updatedOrder = await this.orderRepo.updateOrderStatus(orderId, "CANCELLED", tx);

      // ADVANCED: Release both Virtual and Physical
      await this.fulfillmentService.release(orderId, (order as any).items, tx);

      return updatedOrder;
    });
  }

  async completeOrder(orderId: string) {
    return this.unitOfWork.runInTransaction(async (tx) => {
      await this.commissionService.releaseCommissions(orderId, tx);
      const order = await this.orderRepo.updateOrderStatus(orderId, "COMPLETED", tx);

      await this.outboxService.queue("SEND_NOTIFICATION", {
        userId: order.userId,
        title: "Đơn hàng hoàn tất",
        body: `Đơn hàng #${(order as any).orderNumber} đã hoàn tất.`
      }, tx);

      return order;
    });
  }

  async cleanupExpiredReservations() {
    return 0; 
  }

  async getActiveShipments() {
    return this.orderRepo.getActiveShipments();
  }

  async getOrderById(id: string) {
    return this.orderRepo.getOrderById(id);
  }
}

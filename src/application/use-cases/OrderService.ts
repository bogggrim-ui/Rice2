import { prisma } from "../../infrastructure/database/client";
import { OrderStatus, PaymentStatus, InventoryStatus, Prisma } from "@prisma/client";
import { 
  ICommissionService, 
  IAuditService, 
  INotificationService 
} from "../interfaces/services";
import { FulfillmentService } from "./FulfillmentService";

export class OrderService {
  constructor(
    private commissionService: ICommissionService,
    private fulfillmentService: FulfillmentService,
    private auditService: IAuditService,
    private notificationService: INotificationService
  ) {}

  /**
   * Creates a draft order with shipping info and coordinates.
   */
  async createOrder(
    userId: string, 
    items: { productId: string; quantity: number; price: number }[],
    shippingInfo?: { name: string; phone: string; address: string; lat?: number; lon?: number }
  ) {
    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return prisma.$transaction(async (tx) => {
      const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const reservationExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

      const order = await tx.order.create({
        data: {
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
        },
        include: { items: true },
      });

      // DEEP FULFILLMENT: Allocate inventory
      await this.fulfillmentService.allocate(
        order.id, 
        items, 
        shippingInfo?.lat && shippingInfo?.lon ? { lat: shippingInfo.lat, lon: shippingInfo.lon } : undefined,
        tx
      );

      return order;
    });
  }

  /**
   * Cancels an order and releases resources.
   */
  async cancelOrder(orderId: string, userId?: string) {
    return prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId }
      });

      if (!order) throw new Error("Order not found");
      if (userId && order.userId !== userId) throw new Error("Unauthorized");
      if (!["DRAFT", "PENDING_PAYMENT"].includes(order.status)) {
        throw new Error("Only draft or pending payment orders can be cancelled");
      }

      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: { status: "CANCELLED" }
      });

      // DEEP FULFILLMENT: Release stock
      await this.fulfillmentService.release(orderId, tx);

      // Audit Log
      await this.auditService.logAction(
        userId || "SYSTEM",
        "ORDER_CANCELLED",
        "Order",
        orderId,
        { previousStatus: order.status }
      );

      return updatedOrder;
    });
  }

  /**
   * ATOMIC: Process payment + Nearest Warehouse Search + Stock Deduction (FEFO) + Auditing.
   */
  async finalizeOrderPayment(orderId: string, referenceCode: string) {
    return prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true, user: true },
      });

      if (!order || order.status === "PAID" || order.status === "COMPLETED") {
        throw new Error("Đơn hàng không tồn tại hoặc đã được thanh toán");
      }

      // Mark reservations as consumed (by deleting them)
      // The actual stock was already decremented during reservation
      await tx.inventoryReservation.deleteMany({
        where: { orderId }
      });

      // Clear the expiration timer
      await tx.order.update({
        where: { id: orderId },
        data: { reservationExpiresAt: null }
      });

      // 2. Commissions (PENDING)
      await this.commissionService.calculateCommissions(orderId, tx);

      // 3. Payment Status
      await tx.payment.create({
        data: {
          orderId,
          amount: order.finalAmount,
          method: "VIETQR",
          status: "SUCCESS",
          referenceCode,
          paidAt: new Date(),
        },
      });

      // 4. Audit Log
      await this.auditService.logAction(
        order.userId,
        "PAYMENT_FINALIZED",
        "ORDER",
        orderId,
        { amount: Number(order.finalAmount), ref: referenceCode }
      );

      return tx.order.update({
        where: { id: orderId },
        data: { status: "PAID" },
      });
    });
  }

  /**
   * Processes a full refund, restores inventory (inspection required), and claws back commissions.
   */
  async refundOrder(orderId: string) {
    return prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true, commissions: true },
      });

      if (!order) throw new Error("Order not found");
      if (order.status === "DRAFT") throw new Error("Cannot refund draft order");

      // 1. Restore Inventory via Fulfillment
      await this.fulfillmentService.release(orderId, tx);

      // 2. Clawback Commissions
      await this.commissionService.clawbackCommissions(orderId, tx);

      // 3. Update Order & Payment Status
      await tx.payment.updateMany({
        where: { orderId },
        data: { status: "REFUNDED" }
      });

      // 4. Audit
      await this.auditService.logAction(
        order.userId,
        "ORDER_REFUNDED",
        "ORDER",
        orderId,
        { amount: Number(order.finalAmount) }
      );

      return tx.order.update({
        where: { id: orderId },
        data: { status: "CANCELLED", reservationExpiresAt: null },
      });
    });
  }

  /**
   * Updates an order's shipment status and records it in the audit log.
   */
  async updateShipmentStatus(orderId: string, status: "SHIPPING" | "DELIVERED" | "COMPLETED") {
    if (status === "COMPLETED") {
      return this.completeOrder(orderId);
    }

    return prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: orderId },
        data: { status },
      });

      if (status === "SHIPPING") {
        await this.notificationService.notify(
          order.userId,
          "Đơn hàng đang được giao",
          `Đơn hàng #${order.orderNumber} của bạn đang trên đường tới. Vui lòng chú ý điện thoại.`
        );
      }

      return order;
    });
  }

  async completeOrder(orderId: string) {
    return prisma.$transaction(async (tx) => {
      await this.commissionService.releaseCommissions(orderId, tx);
      
      const order = await tx.order.update({
        where: { id: orderId },
        data: { status: "COMPLETED" },
        include: { commissions: true }
      });

      await this.notificationService.notify(
        order.userId,
        "Đơn hàng hoàn tất",
        `Đơn hàng #${order.orderNumber} đã hoàn tất. Cảm ơn quý khách!`
      );

      // Notify commission earners
      for (const comm of order.commissions) {
        await this.notificationService.notify(
          comm.userId,
          "Hoa hồng đã được giải ngân",
          `Bạn nhận được ${Number(comm.amount).toLocaleString()}đ hoa hồng từ đơn hàng #${order.orderNumber}.`,
          "FINANCE"
        );
      }

      await this.auditService.logAction(
        "SYSTEM",
        "ORDER_COMPLETED",
        "Order",
        orderId,
        {}
      );

      return order;
    });
  }

  async getActiveShipments() {
    return prisma.order.findMany({
      where: {
        status: { in: ["PAID", "SHIPPING"] }
      },
      include: { 
        items: { include: { product: true } },
        user: true 
      },
      orderBy: { createdAt: "desc" }
    });
  }

  async getOrderById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: { 
        items: { include: { product: true } },
        user: true,
        payments: true,
        commissions: { include: { user: true } }
      },
    });
  }

  /**
   * Periodic task to cleanup expired reservations.
   */
  async cleanupExpiredReservations() {
    const now = new Date();
    const expiredOrders = await prisma.order.findMany({
      where: {
        status: "PENDING_PAYMENT",
        reservationExpiresAt: { lt: now }
      },
      select: { id: true }
    });

    for (const order of expiredOrders) {
      await prisma.$transaction(async (tx) => {
        await this.fulfillmentService.release(order.id, tx);
        await tx.order.update({
          where: { id: order.id },
          data: { 
            status: "CANCELLED", 
            reservationExpiresAt: null 
          }
        });

        await this.auditService.logAction(
          "SYSTEM",
          "RESERVATION_EXPIRED",
          "ORDER",
          order.id,
          {}
        );
      });
    }

    return expiredOrders.length;
  }
}

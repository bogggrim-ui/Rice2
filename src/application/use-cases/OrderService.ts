import { prisma } from "../../infrastructure/database/client";
import { OrderStatus, PaymentStatus, InventoryStatus } from "@prisma/client";
import { CommissionService } from "./CommissionService";
import { LogisticsService } from "./LogisticsService";
import { AuditService } from "./AuditService";
import { NotificationService } from "../services/NotificationService";

const commissionService = new CommissionService();
const logisticsService = new LogisticsService();
const auditService = new AuditService();
const notificationService = new NotificationService();

export class OrderService {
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

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId,
          status: "DRAFT",
          totalAmount,
          finalAmount: totalAmount,
          recipientName: shippingInfo?.name,
          recipientPhone: shippingInfo?.phone,
          shippingAddress: shippingInfo?.address,
          latitude: shippingInfo?.lat,
          longitude: shippingInfo?.lon,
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

      // Audit Log
      await auditService.logAction(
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

      // 1. Stock Deduction (Nearest Warehouse + FEFO)
      // Logic for warehouse selection and FEFO batch deduction
      for (const item of order.items) {
        let warehouseId: string | undefined;
        
        if (order.latitude && order.longitude) {
          const nearest = await logisticsService.findNearestWarehouse(
            Number(order.latitude), 
            Number(order.longitude), 
            item.productId, 
            item.quantity
          );
          if (nearest) warehouseId = nearest.id;
        }

        let remainingToDeduct = item.quantity;
        const batches = await tx.batch.findMany({
          where: { 
            productId: item.productId, 
            status: "AVAILABLE", 
            quantity: { gt: 0 },
            warehouseId: warehouseId
          },
          orderBy: { expiryDate: "asc" },
        });

        const finalBatches = (batches.length === 0 && warehouseId) 
          ? await tx.batch.findMany({
              where: { productId: item.productId, status: "AVAILABLE", quantity: { gt: 0 } },
              orderBy: { expiryDate: "asc" }
            })
          : batches;

        for (const batch of finalBatches) {
          if (remainingToDeduct === 0) break;
          const deduction = Math.min(batch.quantity, remainingToDeduct);
          await tx.batch.update({
            where: { id: batch.id },
            data: { 
              quantity: { decrement: deduction },
              status: batch.quantity === deduction ? "SOLD" : "AVAILABLE"
            },
          });
          remainingToDeduct -= deduction;
        }

        if (remainingToDeduct > 0) {
          throw new Error(`Không đủ tồn kho cho sản phẩm ${item.productId}`);
        }
      }

      // 2. Commissions (PENDING)
      await commissionService.calculateCommissions(orderId, tx);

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
      await auditService.logAction(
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

      // 1. Restore Inventory (Mark as DAMAGED/FOR_INSPECTION)
      // Note: Returned agricutural goods are not directly resellable.
      for (const item of order.items) {
        // We restore to a temporary "DAMAGED" state in the system
        // Ideally we'd find the original batches, but we increment the first available batch for simplicity in this slice
        const batch = await tx.batch.findFirst({
           where: { productId: item.productId }
        });
        if (batch) {
            await tx.batch.update({
                where: { id: batch.id },
                data: { 
                    quantity: { increment: item.quantity },
                    status: "DAMAGED" // Requires inspection
                }
            });
        }
      }

      // 2. Clawback Commissions
      await commissionService.clawbackCommissions(orderId, tx);

      // 3. Update Order & Payment Status
      await tx.payment.updateMany({
        where: { orderId },
        data: { status: "REFUNDED" }
      });

      // 4. Audit
      await auditService.logAction(
        order.userId,
        "ORDER_REFUNDED",
        "ORDER",
        orderId,
        { amount: Number(order.finalAmount) }
      );

      return tx.order.update({
        where: { id: orderId },
        data: { status: "CANCELLED" },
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
        await notificationService.create(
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
      await commissionService.releaseCommissions(orderId, tx);
      
      const order = await tx.order.update({
        where: { id: orderId },
        data: { status: "COMPLETED" },
        include: { commissions: true }
      });

      await notificationService.create(
        order.userId,
        "Đơn hàng hoàn tất",
        `Đơn hàng #${order.orderNumber} đã hoàn tất. Cảm ơn quý khách!`
      );

      // Notify commission earners
      for (const comm of order.commissions) {
        await notificationService.create(
          comm.userId,
          "Hoa hồng đã được giải ngân",
          `Bạn nhận được ${Number(comm.amount).toLocaleString()}đ hoa hồng từ đơn hàng #${order.orderNumber}.`,
          "FINANCE"
        );
      }

      await auditService.logAction(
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
}

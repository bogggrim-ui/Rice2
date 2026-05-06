import { Order, OrderItem } from "@prisma/client";

export interface IOrderRepository {
  createOrder(data: any, tx?: any): Promise<Order>;
  getOrderById(id: string): Promise<any>;
  updateOrderStatus(id: string, status: string, tx?: any): Promise<Order>;
  getActiveShipments(): Promise<any[]>;
  getOrdersWithExpiredReservations(now: Date): Promise<any[]>;
}

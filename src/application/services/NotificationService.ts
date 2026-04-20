import { prisma } from "../../infrastructure/database/client";

/**
 * Service for sending in-app notifications.
 */
export class NotificationService {
  async create(userId: string, title: string, message: string, type: string = "SYSTEM") {
    return prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        isRead: false
      }
    });
  }

  /**
   * Alias for create - used in various server actions
   */
  async notify(userId: string, title: string, message: string, type: string = "SYSTEM") {
    return this.create(userId, title, message, type);
  }

  async getUnreadCount(userId: string) {
    return prisma.notification.count({
      where: { userId, isRead: false }
    });
  }

  async markAsRead(notificationId: string) {
    return prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true }
    });
  }
}

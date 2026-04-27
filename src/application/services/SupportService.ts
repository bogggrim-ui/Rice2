
import { prisma } from "@/infrastructure/database/client";
// @ts-ignore
import { TicketStatus, TicketPriority } from "@prisma/client";

export class SupportService {
  async createTicket(data: {
    userId: string;
    subject: string;
    message: string;
    priority?: TicketPriority;
    category?: string;
  }) {
    return await (prisma as any).supportTicket.create({
      data: {
        userId: data.userId,
        subject: data.subject,
        message: data.message,
        priority: data.priority || "MEDIUM",
        category: data.category,
      },
    });
  }

  async getTicketsByUser(userId: string) {
    return await (prisma as any).supportTicket.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  async getAllTickets() {
    return await (prisma as any).supportTicket.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          }
        }
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getTicketDetails(id: string) {
    return await (prisma as any).supportTicket.findUnique({
      where: { id },
      include: {
        user: true,
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
  }

  async addMessage(data: {
    ticketId: string;
    senderId: string;
    message: string;
    isAdmin?: boolean;
  }) {
    const message = await (prisma as any).ticketMessage.create({
      data: {
        ticketId: data.ticketId,
        senderId: data.senderId,
        message: data.message,
        isAdmin: data.isAdmin || false,
      },
    });

    // Update ticket updated time
    await (prisma as any).supportTicket.update({
      where: { id: data.ticketId },
      data: { updatedAt: new Date() },
    });

    return message;
  }

  async updateTicketStatus(id: string, status: TicketStatus, adminNote?: string) {
    return await (prisma as any).supportTicket.update({
      where: { id },
      data: { 
        status,
        ...(adminNote && { adminNote })
      },
    });
  }
}

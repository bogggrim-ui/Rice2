import { EmailService } from "../services/EmailService";

export class NotificationOrchestrator {
  constructor(private emailService: EmailService) {}

  async sendOrderConfirmation(orderId: string, email: string) {
    // Stub implementation
    console.log(`Sending order confirmation for ${orderId} to ${email}`);
  }
}

import { Resend } from 'resend';

export class EmailService {
  private fromEmail = "AgriSystem <notifications@agrisystem.com>";
  private _resend: Resend | null = null;

  private get resend() {
    if (this._resend) return this._resend;
    
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return null;
    
    this._resend = new Resend(apiKey);
    return this._resend;
  }

  async sendWelcomeEmail(to: string, name: string) {
    const client = this.resend;
    if (!client) return;
    
    try {
      await client.emails.send({
        from: this.fromEmail,
        to,
        subject: 'Chào mừng bạn đến với AgriSystem',
        html: `
          <h1>Xin chào ${name}!</h1>
          <p>Tài khoản của bạn đã được khởi tạo thành công trên hệ thống AgriSystem.</p>
          <p>Bạn có thể đăng nhập để bắt đầu kinh doanh ngay bây giờ.</p>
        `,
      });
    } catch (error) {
      console.error("Failed to send welcome email:", error);
    }
  }

  async sendOrderConfirmation(to: string, orderNumber: string, amount: number) {
    const client = this.resend;
    if (!client) return;

    try {
      await client.emails.send({
        from: this.fromEmail,
        to,
        subject: `Xác nhận đơn hàng #${orderNumber}`,
        html: `
          <h1>Cảm ơn bạn đã đặt hàng!</h1>
          <p>Đơn hàng <strong>#${orderNumber}</strong> của bạn đã được ghi nhận.</p>
          <p>Tổng giá trị: <strong>${amount.toLocaleString()}₫</strong></p>
          <p>Vui lòng tiến hành thanh toán để đơn hàng được xử lý.</p>
        `,
      });
    } catch (error) {
      console.error("Failed to send order confirmation:", error);
    }
  }

  async sendPayoutStatus(to: string, amount: number, status: 'APPROVED' | 'REJECTED', reason?: string) {
    const client = this.resend;
    if (!client) return;

    const statusText = status === 'APPROVED' ? 'đã được chấp nhận' : 'bị từ chối';
    
    try {
      await client.emails.send({
        from: this.fromEmail,
        to,
        subject: `Thông báo kết quả yêu cầu rút tiền`,
        html: `
          <h1>Thông báo rút tiền</h1>
          <p>Yêu cầu rút số tiền <strong>${amount.toLocaleString()}₫</strong> của bạn <strong>${statusText}</strong>.</p>
          ${reason ? `<p>Lý do: ${reason}</p>` : ''}
        `,
      });
    } catch (error) {
      console.error("Failed to send payout status email:", error);
    }
  }

  async sendRawEmail(to: string, subject: string, body: string) {
    const client = this.resend;
    if (!client) return;

    try {
      await client.emails.send({
        from: this.fromEmail,
        to,
        subject,
        html: `<p>${body}</p>`,
      });
    } catch (error) {
      console.error("Failed to send raw email:", error);
    }
  }
}

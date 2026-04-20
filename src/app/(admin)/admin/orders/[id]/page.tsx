import { OrderService } from "@/application/use-cases/OrderService";
import { VietQRService } from "@/application/services/VietQRService";
import { confirmPaymentAction } from "@/app/actions/orders";
import { notFound } from "next/navigation";

const orderService = new OrderService();
const vietQrService = new VietQRService();

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await orderService.getOrderById(id);

  if (!order) notFound();

  const qrUrl = vietQrService.generateQrUrl(
    Number(order.finalAmount),
    `THANH TOAN DON HANG ${order.orderNumber}`
  );

  return (
    <div className="order-details">
      <div className="details-header">
        <h1>Đơn hàng {order.orderNumber}</h1>
        <span className={`status-badge ${order.status.toLowerCase()}`}>{order.status}</span>
      </div>

      <div className="details-grid">
        <div className="order-info-card">
          <h3>Thông tin sản phẩm</h3>
          <table className="items-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>SL</th>
                <th>Đơn giá</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map(item => (
                <tr key={item.id}>
                  <td>{item.product.name}</td>
                  <td>{item.quantity}</td>
                  <td>{Number(item.unitPrice).toLocaleString()}đ</td>
                  <td>{Number(item.totalPrice).toLocaleString()}đ</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3}>Tổng cộng</td>
                <td className="total-cell">{Number(order.finalAmount).toLocaleString()}đ</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="payment-card">
          <h3>Thanh toán VietQR</h3>
          {order.status === "DRAFT" || order.status === "PENDING_PAYMENT" ? (
            <div className="qr-wrapper">
              <p>Quét mã bên dưới để thanh toán qua ứng dụng Ngân hàng</p>
              <img src={qrUrl} alt="VietQR" className="qr-code" />
              <div className="qr-meta">
                <p>Số tiền: <b>{Number(order.finalAmount).toLocaleString()}đ</b></p>
                <p>Nội dung: <b>{order.orderNumber}</b></p>
              </div>

              <div className="admin-actions">
                <hr />
                <p className="admin-hint">Xác nhận thanh toán (Dành cho Admin)</p>
                <form action={confirmPaymentAction}>
                  <input type="hidden" name="orderId" value={order.id} />
                  <input name="referenceCode" placeholder="Mã giao dịch ngân hàng" required />
                  <button type="submit" className="btn-confirm">Xác nhận đã nhận tiền</button>
                </form>
              </div>
            </div>
          ) : (
            <div className="payment-success">
              <div className="success-icon">✓</div>
              <h3>Đơn hàng đã được thanh toán</h3>
              <p>Mã tham chiếu: {order.payments[0]?.referenceCode}</p>
              <p>Ngày thanh toán: {order.payments[0]?.paidAt?.toLocaleDateString("vi-VN")}</p>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .order-details { display: flex; flex-direction: column; gap: var(--spacing-6); }
        .details-header { display: flex; align-items: center; gap: var(--spacing-4); }
        .details-header h1 { color: var(--color-accent); }
        
        .status-badge {
          padding: 4px 12px;
          border-radius: var(--radius-full);
          font-size: var(--text-xs);
          font-weight: 700;
          text-transform: uppercase;
        }
        .status-badge.paid { background: var(--color-success); color: white; }
        .status-badge.draft { background: var(--color-bg-elevated); color: var(--color-text-secondary); }

        .details-grid { display: grid; grid-template-columns: 1fr 400px; gap: var(--spacing-6); }
        
        .order-info-card, .payment-card {
          background: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--spacing-6);
        }

        .items-table { width: 100%; border-collapse: collapse; margin-top: var(--spacing-4); }
        .items-table th { text-align: left; padding: var(--spacing-3); color: var(--color-text-muted); font-size: var(--text-xs); }
        .items-table td { padding: var(--spacing-3); border-top: 1px solid var(--color-border); }
        .total-cell { font-weight: 700; color: var(--color-accent); font-size: var(--text-lg); }

        .qr-wrapper { text-align: center; display: flex; flex-direction: column; align-items: center; gap: var(--spacing-4); }
        .qr-code { width: 250px; height: 250px; background: white; padding: 10px; border-radius: var(--radius-md); }
        .qr-meta { background: var(--color-bg-primary); padding: var(--spacing-4); border-radius: var(--radius-md); width: 100%; }
        
        .admin-actions { width: 100%; margin-top: var(--spacing-4); display: flex; flex-direction: column; gap: var(--spacing-3); }
        .admin-hint { font-size: var(--text-xs); font-weight: 600; color: var(--color-info); }
        .admin-actions input {
          width: 100%;
          background: var(--color-bg-primary);
          border: 1px solid var(--color-border);
          color: white;
          padding: var(--spacing-3);
          border-radius: var(--radius-md);
          margin-bottom: var(--spacing-2);
        }
        .btn-confirm {
          width: 100%;
          background: var(--color-info);
          color: white;
          padding: var(--spacing-3);
          border-radius: var(--radius-md);
          font-weight: 600;
        }

        .payment-success { text-align: center; color: var(--color-success); padding: var(--spacing-10) 0; }
        .success-icon { font-size: 48px; margin-bottom: var(--spacing-4); }
      `}</style>
    </div>
  );
}

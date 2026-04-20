import { OrderService } from "@/application/use-cases/OrderService";
import { completeOrderAction } from "@/app/actions/shipments";

const orderService = new OrderService();

export default async function AdminShipmentsPage() {
  const activeShipments = await orderService.getActiveShipments();

  return (
    <div className="shipment-container">
      <h1>Quản lý Vận chuyển</h1>
      <p>Theo dõi trạng thái giao hàng và hoàn tất đơn hàng</p>

      <div className="shipment-grid">
        {activeShipments.length === 0 ? (
          <div className="empty-state">Hiện không có đơn hàng nào đang vận chuyển.</div>
        ) : (
          activeShipments.map(s => (
            <div key={s.id} className="shipment-card">
              <div className="card-header">
                <div>
                  <span className="order-no">{s.orderNumber}</span>
                  <span className="status-tag">{s.status}</span>
                </div>
                <span className="date">{s.createdAt.toLocaleDateString("vi-VN")}</span>
              </div>

              <div className="card-body">
                <div className="info-group">
                  <label>Người nhận</label>
                  <p>{s.recipientName || s.user.name}</p>
                </div>
                <div className="info-group">
                  <label>Số điện thoại</label>
                  <p>{s.recipientPhone || "Khống có"}</p>
                </div>
                <div className="info-group">
                  <label>Địa chỉ giao hàng</label>
                  <p>{s.shippingAddress || "Chưa cung cấp"}</p>
                </div>
              </div>

              <div className="card-footer">
                <form action={completeOrderAction}>
                  <input type="hidden" name="orderId" value={s.id} />
                  <button type="submit" className="btn-complete">
                    Xác nhận Đã giao & Trả hoa hồng
                  </button>
                </form>
              </div>
            </div>
          ))
        )}
      </div>

      <style jsx>{`
        .shipment-container { display: flex; flex-direction: column; gap: var(--spacing-6); }
        h1 { color: var(--color-accent); }
        
        .shipment-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: var(--spacing-6); }
        
        .shipment-card {
          background: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          display: flex;
          flex-direction: column;
        }
        
        .card-header { 
          padding: var(--spacing-4); 
          border-bottom: 1px solid var(--color-border); 
          display: flex; 
          justify-content: space-between; 
          align-items: center; 
        }
        
        .order-no { font-weight: 700; margin-right: var(--spacing-3); }
        .status-tag { 
          font-size: var(--text-xs); 
          background: var(--color-info-subtle); 
          color: var(--color-info); 
          padding: 2px 8px; 
          border-radius: 4px;
        }
        .date { font-size: var(--text-xs); color: var(--color-text-muted); }
        
        .card-body { padding: var(--spacing-4); display: flex; flex-direction: column; gap: var(--spacing-4); }
        .info-group label { font-size: var(--text-xs); color: var(--color-text-muted); font-weight: 600; text-transform: uppercase; }
        .info-group p { font-size: var(--text-sm); font-weight: 500; }
        
        .card-footer { padding: var(--spacing-4); border-top: 1px solid var(--color-border); }
        .btn-complete {
          width: 100%;
          background: var(--color-success);
          color: white;
          padding: var(--spacing-3);
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: var(--text-sm);
          transition: all 0.2s;
        }
        .btn-complete:hover { filter: brightness(1.1); transform: translateY(-1px); }
        
        .empty-state { grid-column: 1 / -1; text-align: center; padding: var(--spacing-20); color: var(--color-text-muted); }
      `}</style>
    </div>
  );
}

import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";

export default async function AdminWarehousesPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const warehouses = await prisma.warehouse.findMany({
    include: {
      batches: {
        where: { status: "AVAILABLE" }
      }
    }
  });

  return (
    <div className="warehouse-container">
      <div className="header-row">
        <div>
          <h1>Hệ thống Kho hàng & Logistics</h1>
          <p>Quản lý điểm lưu kho và tọa độ vận chuyển thông minh</p>
        </div>
        <button className="btn-add">+ Thêm kho mới</button>
      </div>

      <div className="warehouse-grid">
        {warehouses.map(w => {
          const totalStock = w.batches.reduce((sum, b) => sum + b.quantity, 0);
          return (
            <div key={w.id} className="warehouse-card glass-card">
              <div className="w-header">
                <h3>{w.name} {w.isCore && <span className="badge-core">Trung tâm</span>}</h3>
                <span className="location-tag">📍 {w.latitude}, {w.longitude}</span>
              </div>
              
              <div className="w-body">
                <p className="address">{w.address}</p>
                <div className="stock-info">
                  <label>Sản phẩm trong kho</label>
                  <span className="value">{totalStock.toLocaleString()} kg</span>
                </div>
              </div>

              <div className="w-actions">
                <button className="btn-edit">Sửa tọa độ</button>
                <button className="btn-view">Chi tiết lô hàng</button>
              </div>
            </div>
          )
        })}
      </div>

      <style jsx>{`
        .warehouse-container { display: flex; flex-direction: column; gap: var(--spacing-8); }
        .header-row { display: flex; justify-content: space-between; align-items: center; }
        .header-row h1 { color: var(--color-accent); }
        
        .btn-add { background: var(--color-accent); color: var(--color-bg-primary); padding: 8px 16px; border-radius: 8px; font-weight: 700; }
        
        .warehouse-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: var(--spacing-6); }
        .warehouse-card { 
          padding: var(--spacing-6); 
          background: var(--color-bg-secondary); 
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          display: flex;
          flex-direction: column;
          gap: var(--spacing-4);
        }

        .w-header { display: flex; flex-direction: column; gap: 4px; }
        .badge-core { font-size: 10px; background: var(--color-info); color: white; padding: 2px 6px; border-radius: 4px; margin-left: 8px; vertical-align: middle; }
        .location-tag { font-size: var(--text-xs); color: var(--color-text-muted); }

        .address { font-size: var(--text-sm); opacity: 0.8; height: 3em; overflow: hidden; }
        .stock-info { display: flex; justify-content: space-between; align-items: center; padding-top: var(--spacing-4); border-top: 1px solid var(--color-border); }
        .stock-info label { font-size: var(--text-xs); color: var(--color-text-muted); }
        .stock-info .value { font-weight: 700; color: var(--color-accent); }

        .w-actions { display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-2); margin-top: var(--spacing-2); }
        .btn-edit, .btn-view { padding: 8px; border-radius: 6px; font-size: var(--text-xs); font-weight: 600; }
        .btn-edit { background: var(--color-bg-elevated); border: 1px solid var(--color-border); color: white; }
        .btn-view { background: rgba(255,255,255,0.05); color: white; }
      `}</style>
    </div>
  );
}

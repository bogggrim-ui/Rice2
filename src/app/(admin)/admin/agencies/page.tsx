import { CreditService } from "@/application/use-cases/CreditService";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";

const creditService = new CreditService();

export default async function AdminAgenciesPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const agencies = await creditService.getAgenciesDebtOverview();

  return (
    <div className="agencies-container">
      <div className="header-row">
        <div>
          <h1>Quản lý Hệ thống Đại lý</h1>
          <p>Kiểm soát hạn mức tín dụng và công nợ đại lý</p>
        </div>
      </div>

      <div className="agencies-grid">
        {agencies.length === 0 ? (
          <div className="empty-card">Chưa có đại ký nào trong hệ thống.</div>
        ) : (
          agencies.map(agency => (
            <div key={agency.id} className="agency-card glass-card">
              <div className="agency-info">
                <h3>{agency.name}</h3>
                <span className={`status-badge ${agency.kycStatus}`}>{agency.kycStatus}</span>
              </div>

              <div className="debt-meter">
                <div className="meter-info">
                  <label>Công nợ hiện tại</label>
                  <span>{Number(agency.currentDebt).toLocaleString()}đ</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ 
                      width: `${Math.min((Number(agency.currentDebt) / Math.max(Number(agency.creditLimit), 1)) * 100, 100)}%`,
                      backgroundColor: Number(agency.currentDebt) > Number(agency.creditLimit) ? "var(--color-danger)" : "var(--color-accent)"
                    }} 
                  />
                </div>
                <div className="meter-footer">
                  <span>Hạn mức: {Number(agency.creditLimit).toLocaleString()}đ</span>
                </div>
              </div>

              <div className="actions-row">
                <button className="btn-secondary">Điều chỉnh hạn mức</button>
                <button className="btn-primary">Chi tiết kho</button>
              </div>
            </div>
          ))
        )}
      </div>

      <style jsx>{`
        .agencies-container { display: flex; flex-direction: column; gap: var(--spacing-8); }
        .header-row h1 { color: var(--color-accent); }
        
        .agencies-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: var(--spacing-6); }
        .agency-card { 
          padding: var(--spacing-6); 
          border-radius: var(--radius-xl); 
          display: flex; 
          flex-direction: column; 
          gap: var(--spacing-6);
          background: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
        }
        
        .agency-info { display: flex; justify-content: space-between; align-items: center; }
        .status-badge { font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; }
        .status-badge.VERIFIED { background: var(--color-accent-subtle); color: var(--color-accent); }
        
        .debt-meter { display: flex; flex-direction: column; gap: 8px; }
        .meter-info { display: flex; justify-content: space-between; font-size: var(--text-sm); }
        .progress-bar { height: 8px; background: rgba(255,255,255,0.05); border-radius: 4px; overflow: hidden; }
        .progress-fill { height: 100%; transition: width 0.3s ease; }
        .meter-footer { text-align: right; font-size: var(--text-xs); color: var(--color-text-muted); }

        .actions-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-2); }
        .btn-primary, .btn-secondary { 
          padding: var(--spacing-2); 
          border-radius: var(--radius-md); 
          font-weight: 600; 
          font-size: var(--text-xs); 
          text-align: center;
        }
        .btn-primary { background: var(--color-accent); color: var(--color-bg-primary); }
        .btn-secondary { background: var(--color-bg-elevated); color: white; border: 1px solid var(--color-border); }
        
        .empty-card { text-align: center; padding: 40px; color: var(--color-text-muted); background: var(--color-bg-secondary); border-radius: var(--radius-lg); }
      `}</style>
    </div>
  );
}

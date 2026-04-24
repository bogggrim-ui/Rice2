import { prisma } from "@/infrastructure/database/client";
import { AlertTriangle, Shield, Info, HardDrive, Cpu, User, Terminal, Activity, Search } from "lucide-react";

export default async function AdminLogsPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100
  });

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="justify-between">
        <div className="flex-col" style={{ gap: '8px' }}>
          <div className="flex-row">
            <span style={{ 
              background: '#f1f5f9', color: '#475569', fontSize: '10px', fontWeight: '800', 
              padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' 
            }}>Phân Tích Forensics</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>
            Truy Vấn <span style={{ color: '#14532d' }}>Nhật Ký Hệ Thống</span>
          </h1>
          <p style={{ color: '#64748b', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={16} className="text-accent" /> Giám sát toàn bộ biến động tài chính, bảo mật và vận hành hạ tầng.
          </p>
        </div>

        <div className="card-premium" style={{ padding: '12px 24px', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '12px' }}>
           <Terminal size={16} className="text-slate-400" />
           <span style={{ fontSize: '11px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Stream: LIVE_FORENSICS</span>
        </div>
      </div>

      {/* Audit Ledger */}
      <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '24px 32px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Sổ Cái Kiểm Toán (100 Sự Kiện Gần Nhất)</h3>
           <div className="flex-row" style={{ gap: '16px' }}>
              <div style={{ position: 'relative' }}>
                 <Search size={14} style={{ position: 'absolute', left: '12px', top: '10px', color: '#94a3b8' }} />
                 <input 
                   placeholder="Lọc sự kiện..." 
                   style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 12px 8px 36px', fontSize: '12px', fontWeight: '600', outline: 'none' }}
                 />
              </div>
           </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Dấu Thời Gian</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Tác Nhân</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Hành Động</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Đối Tượng</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Chi Tiết Phụ</th>
              </tr>
            </thead>
            <tbody style={{ background: 'white' }}>
              {logs.map((log) => (
                <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9' }} className="hover:bg-slate-50 transition-colors">
                  <td style={{ padding: '20px 32px' }}>
                    <div className="flex-col" style={{ gap: '2px' }}>
                       <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a', fontFamily: 'monospace' }}>
                          {log.createdAt.toLocaleDateString('vi-VN')}
                       </span>
                       <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace' }}>
                          {log.createdAt.toLocaleTimeString('vi-VN')}
                       </span>
                    </div>
                  </td>
                  <td style={{ padding: '20px 32px' }}>
                    {log.userId === "SYSTEM" ? (
                      <div className="flex-row" style={{ gap: '8px', background: '#f0f9ff', padding: '4px 10px', borderRadius: '6px', border: '1px solid #e0f2fe', width: 'fit-content' }}>
                         <Cpu size={12} className="text-blue-600" />
                         <span style={{ fontSize: '10px', fontWeight: '800', color: '#0284c7', textTransform: 'uppercase' }}>Hệ Thống</span>
                      </div>
                    ) : (
                      <div className="flex-row" style={{ gap: '8px', background: '#f8fafc', padding: '4px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', width: 'fit-content' }}>
                         <User size={12} className="text-slate-600" />
                         <span style={{ fontSize: '10px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Quản Trị</span>
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '20px 32px' }}>
                    <div className="flex-row" style={{ gap: '10px' }}>
                      {getActionIconStyled(log.action)}
                      <span style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>{log.action}</span>
                    </div>
                  </td>
                  <td style={{ padding: '20px 32px' }}>
                    <div className="flex-col">
                       <span style={{ fontSize: '12px', fontWeight: '800', color: '#64748b' }}>{log.entityType}</span>
                       <span style={{ fontSize: '10px', color: '#cbd5e1', fontFamily: 'monospace' }}>ID: {log.entityId.slice(-8)}</span>
                    </div>
                  </td>
                  <td style={{ padding: '20px 32px' }}>
                     <div style={{ 
                        maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace', fontStyle: 'italic'
                     }}>
                        {JSON.stringify(log.metadata)}
                     </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Advisory Section */}
      <div className="card-premium" style={{ background: '#f8fafc', borderStyle: 'dashed', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
         <p style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={16} /> Toàn bộ nhật ký được lưu trữ bất biến (Immutable) và không thể bị xóa bởi bất kỳ người dùng nào.
         </p>
      </div>
    </div>
  );
}

function getActionIconStyled(action: string) {
  if (action.includes("FRAUD") || action.includes("CLAWBACK") || action.includes("REJECT")) {
    return <div style={{ color: '#ef4444' }}><AlertTriangle size={16} /></div>;
  }
  if (action.includes("PAYOUT") || action.includes("COMMISSION") || action.includes("APPROVE") || action.includes("CREATE")) {
    return <div style={{ color: '#14532d' }}><Activity size={16} /></div>;
  }
  return <div style={{ color: '#94a3b8' }}><Info size={16} /></div>;
}

export const runtime = 'edge';

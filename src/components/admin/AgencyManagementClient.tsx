"use client";

import { useState } from "react";
import { Building2, TrendingUp, Database, UserCheck, Wallet, Activity, Plus } from "lucide-react";
import { CreateAgencyModal } from "./CreateAgencyModal";
import { AdjustCreditModal } from "./AdjustCreditModal";
import Link from "next/link";

interface Agency {
  id: string;
  name: string | null;
  creditLimit: any; // Decimal from Prisma
  currentDebt: any; // Decimal from Prisma
  kycStatus: string;
}

interface AgencyManagementClientProps {
  agencies: Agency[];
}

export function AgencyManagementClient({ agencies }: AgencyManagementClientProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [adjustingAgency, setAdjustingAgency] = useState<any>(null);

  return (
    <>
      {/* Header */}
      <div className="justify-between" style={{ marginBottom: '40px' }}>
        <div className="flex-col" style={{ gap: '8px' }}>
          <div className="flex-row">
            <span style={{ 
              background: '#f0fdf4', color: '#14532d', fontSize: '10px', fontWeight: '800', 
              padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' 
            }}>Kiến Trúc Mạng Lưới</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>
            Quản Trị <span style={{ color: '#14532d' }}>Hệ Thống Đại Lý</span>
          </h1>
          <p style={{ color: '#64748b', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={16} className="text-accent" /> Giám sát hạn mức tín dụng và tính toàn vẹn vận hành của các mắt xích trong mạng lưới.
          </p>
        </div>

        <div className="flex-row" style={{ gap: '16px' }}>
          <div className="card-premium" style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
             <div className="flex-col" style={{ alignItems: 'flex-end', gap: '2px' }}>
                <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Đại lý</span>
                <p style={{ fontSize: '24px', fontWeight: '900', color: '#14532d', lineHeight: '1' }}>{agencies.length}</p>
             </div>
             <Wallet size={24} className="text-slate-200" />
          </div>
          
          <button 
            className="btn-primary" 
            onClick={() => setIsCreateModalOpen(true)}
            style={{ height: '56px', padding: '0 24px', borderRadius: '16px' }}
          >
            <Plus size={20} />
            Thêm Đại Lý / CTV
          </button>
        </div>
      </div>

      {/* Agencies Grid */}
      <div className="dashboard-grid">
        {agencies.length === 0 ? (
          <div className="col-12">
            <div className="card-premium" style={{ padding: '100px', textAlign: 'center', background: 'transparent', borderStyle: 'dashed' }}>
              <Building2 size={64} className="text-slate-200" style={{ marginBottom: '24px' }} />
              <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#64748b' }}>Chưa có đại lý nào hoạt động</h3>
              <p style={{ color: '#94a3b8', marginTop: '8px' }}>Hệ thống chưa ghi nhận bất kỳ mắt xích phân phối cấp cao nào.</p>
              <button 
                className="btn-outline" 
                onClick={() => setIsCreateModalOpen(true)}
                style={{ marginTop: '24px' }}
              >
                Cấp tài khoản đầu tiên
              </button>
            </div>
          </div>
        ) : (
          agencies.map(agency => {
            const debt = Number(agency.currentDebt);
            const limit = Math.max(Number(agency.creditLimit), 1);
            const usagePercent = Math.min((debt / limit) * 100, 100);
            const isCritical = debt > limit * 0.9;
            
            return (
              <div key={agency.id} className="col-4">
                <div className="card-premium" style={{ padding: '0', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: '4px', background: isCritical ? '#ef4444' : '#14532d', borderRadius: '20px 20px 0 0' }} />
                  
                  <div style={{ padding: '32px' }}>
                    <div className="justify-between" style={{ marginBottom: '24px' }}>
                      <div className="flex-col" style={{ gap: '4px' }}>
                         <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#0f172a' }}>{agency.name || "N/A"}</h3>
                         <div className="flex-row" style={{ gap: '6px' }}>
                            <UserCheck size={12} className="text-slate-300" />
                            <span style={{ fontSize: '10px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>ID: {agency.id.slice(0, 8)}</span>
                         </div>
                      </div>
                      <span style={{ 
                        fontSize: '10px', fontWeight: '800', padding: '4px 10px', borderRadius: '6px',
                        background: agency.kycStatus === 'VERIFIED' ? '#f0fdf4' : '#fef2f2',
                        color: agency.kycStatus === 'VERIFIED' ? '#16a34a' : '#ef4444',
                        border: '1px solid currentColor'
                      }}>
                        {agency.kycStatus === 'VERIFIED' ? 'ĐÃ XÁC MINH' : 'CHỜ DUYỆT'}
                      </span>
                    </div>

                    <div className="flex-col" style={{ gap: '16px' }}>
                      <div className="justify-between" style={{ alignItems: 'flex-end' }}>
                         <div className="flex-col" style={{ gap: '4px' }}>
                            <label style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Mức độ dư nợ</label>
                            <p style={{ fontSize: '22px', fontWeight: '900', color: isCritical ? '#ef4444' : '#0f172a' }}>
                               {debt.toLocaleString()}<span style={{ fontSize: '12px', marginLeft: '4px', opacity: 0.5 }}>₫</span>
                            </p>
                         </div>
                         <div style={{ textAlign: 'right' }}>
                            <label style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Hiệu suất</label>
                            <p style={{ fontSize: '14px', fontWeight: '900', color: '#475569' }}>{usagePercent.toFixed(1)}%</p>
                         </div>
                      </div>

                      <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                         <div style={{ 
                           height: '100%', width: `${usagePercent}%`, 
                           background: isCritical ? '#ef4444' : '#14532d',
                           transition: 'width 1s ease'
                         }} />
                      </div>

                      <div className="justify-between" style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                         <div className="flex-row" style={{ gap: '8px' }}>
                            <Wallet size={14} className="text-slate-300" />
                            <span style={{ fontSize: '11px', fontWeight: '700', color: '#64748b' }}>Hạn mức tín dụng</span>
                         </div>
                         <span style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a' }}>{limit.toLocaleString()}₫</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '20px 32px', background: '#f8fafc', borderTop: '1px solid #f1f5f9', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <button 
                      className="btn-outline" 
                      onClick={() => setAdjustingAgency({ id: agency.id, name: agency.name, creditLimit: Number(agency.creditLimit) })}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '11px', fontWeight: '800' }}
                    >
                      <TrendingUp size={14} />
                      ĐIỀU CHỈNH
                    </button>
                    <Link href={`/admin/inventory?agencyId=${agency.id}`}>
                      <button className="btn-primary" style={{ width: '100%', padding: '10px', fontSize: '11px', fontWeight: '800' }}>
                        <Database size={14} />
                        KHO HÀNG
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <CreateAgencyModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />

      <AdjustCreditModal 
        isOpen={!!adjustingAgency} 
        onClose={() => setAdjustingAgency(null)} 
        agency={adjustingAgency} 
      />
    </>
  );
}

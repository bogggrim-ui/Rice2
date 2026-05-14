"use client";

import { useState, useEffect } from "react";
import { Building2, TrendingUp, Database, Wallet, Plus, KeyRound } from "lucide-react";
import { CreateAgencyModal } from "./CreateAgencyModal";
import { AdjustCreditModal } from "./AdjustCreditModal";
import { ResetAgencyPasswordModal } from "./ResetAgencyPasswordModal";
import { approveUser, adminWaiveAgencyKycAction } from "@/app/actions/admin";
import { verifyKycAction } from "@/app/actions/kyc";
import Link from "next/link";

interface Agency {
  id: string;
  name: string | null;
  creditLimit: any; // Decimal from Prisma
  currentDebt: any; // Decimal from Prisma
  kycStatus: string;
  status?: string;
  kycIdNumber?: string | null;
}

interface AgencyManagementClientProps {
  agencies: Agency[];
}

export function AgencyManagementClient({ agencies }: AgencyManagementClientProps) {
  const [rows, setRows] = useState<Agency[]>(agencies);

  useEffect(() => {
    setRows(agencies);
  }, [agencies]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [adjustingAgency, setAdjustingAgency] = useState<any>(null);
  const [resetPwdUser, setResetPwdUser] = useState<{ id: string; name: string | null } | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [approveError, setApproveError] = useState<string | null>(null);

  const handleApprove = async (agency: Agency) => {
    setApproveError(null);
    setLoadingId(agency.id);
    try {
      if (agency.status === "PENDING") {
        const acc = await approveUser(agency.id);
        if (!acc.success) {
          setApproveError(acc.error);
          return;
        }
      }
      if (agency.kycStatus !== "VERIFIED") {
        const hasCccd = !!(agency.kycIdNumber && String(agency.kycIdNumber).trim());
        if (hasCccd) {
          const kyc = await verifyKycAction(agency.id, "VERIFIED");
          if (!kyc.success) {
            setApproveError(kyc.error);
            return;
          }
        } else {
          const waived = await adminWaiveAgencyKycAction(agency.id);
          if (!waived.success) {
            setApproveError(waived.error);
            return;
          }
        }
      }
      setRows((prev) =>
        prev.map((a) =>
          a.id === agency.id
            ? {
                ...a,
                kycStatus: "VERIFIED",
                status: agency.status === "PENDING" ? "APPROVED" : a.status,
              }
            : a
        )
      );
    } catch (e) {
      console.error("handleApprove", e);
      setApproveError(e instanceof Error ? e.message : "Đã có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <>
      {approveError ? (
        <div
          role="alert"
          style={{
            padding: "14px 18px",
            borderRadius: "12px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            fontSize: "14px",
            fontWeight: 600,
            lineHeight: 1.5,
            marginBottom: "8px",
          }}
        >
          {approveError}
        </div>
      ) : null}
      {/* Header Area - Robust Flex Layout */}
      <div className="flex-col" style={{ gap: '32px', marginBottom: '48px' }}>
        <div className="justify-between" style={{ alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
          <div className="flex-col" style={{ gap: '12px' }}>
            <div className="flex-row" style={{ gap: '8px' }}>
               <div style={{ background: '#14532d', color: 'white', padding: '4px 12px', borderRadius: '6px', fontSize: '10px', fontWeight: '900', letterSpacing: '1px' }}>CORE</div>
               <span style={{ fontSize: '12px', fontWeight: '700', color: '#64748b' }}>QUẢN TRỊ HỆ THỐNG ĐỐI TÁC</span>
            </div>
            <h1 className="font-display-nexus" style={{ fontSize: '40px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1.5px', lineHeight: '1.1' }}>
              Kiến Trúc <span style={{ color: '#14532d' }}>Mạng Lưới</span>
            </h1>
          </div>

          <button 
            className="btn-primary" 
            onClick={() => setIsCreateModalOpen(true)}
            style={{ 
              height: '64px', padding: '0 40px', borderRadius: '24px', 
              fontSize: '15px', fontWeight: '900', boxShadow: '0 20px 40px -10px rgba(20, 83, 45, 0.4)',
              background: '#14532d', display: 'flex', alignItems: 'center', gap: '12px'
            }}
          >
            <Plus size={24} />
            CẤP TÀI KHOẢN MỚI
          </button>
        </div>

        {/* Overview Stats Bar */}
        <div className="flex-row" style={{ gap: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
          <div className="card-premium" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '20px', background: '#f8fafc', border: '1px solid #e2e8f0', minWidth: 'fit-content' }}>
             <div className="flex-col" style={{ alignItems: 'flex-start', gap: '2px' }}>
                <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Đại lý hoạt động</span>
                <p style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a', lineHeight: '1' }}>{rows.filter(a => a.kycStatus === 'VERIFIED').length}</p>
             </div>
             <div style={{ width: '1px', height: '32px', background: '#e2e8f0' }} />
             <div className="flex-col" style={{ alignItems: 'flex-start', gap: '2px' }}>
                <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Chờ xác thực</span>
                <p style={{ fontSize: '24px', fontWeight: '900', color: '#ef4444', lineHeight: '1' }}>{rows.filter(a => a.kycStatus !== 'VERIFIED').length}</p>
             </div>
          </div>

          <div className="card-premium" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '12px', background: 'white', border: '1px solid #e2e8f0', minWidth: 'fit-content' }}>
             <div style={{ width: '40px', height: '40px', background: '#f0fdf4', color: '#166534', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <TrendingUp size={20} />
             </div>
             <div className="flex-col" style={{ gap: '0' }}>
                <span style={{ fontSize: '10px', fontWeight: '800', color: '#64748b' }}>TĂNG TRƯỞNG MẠNG LƯỚI</span>
                <span style={{ fontSize: '14px', fontWeight: '900', color: '#14532d' }}>+12% tháng này</span>
             </div>
          </div>
        </div>
      </div>

      {/* Agencies Grid */}
      <div className="dashboard-grid">
        {rows.length === 0 ? (
          <div className="col-12">
            <div className="card-premium" style={{ padding: '100px', textAlign: 'center', background: 'rgba(248, 250, 252, 0.5)', borderStyle: 'dashed', borderColor: '#cbd5e1' }}>
              <Building2 size={64} className="text-slate-300" style={{ marginBottom: '24px', opacity: 0.5 }} />
              <h3 style={{ fontSize: '22px', fontWeight: '900', color: '#64748b' }}>Hệ thống chưa có đại lý</h3>
              <p style={{ color: '#94a3b8', marginTop: '12px', maxWidth: '400px', margin: '12px auto 0', fontWeight: '500' }}>
                Bắt đầu xây dựng mạng lưới phân phối bằng cách cấp tài khoản cho đại lý hoặc cộng tác viên đầu tiên của bạn.
              </p>
              <button 
                className="btn-primary" 
                onClick={() => setIsCreateModalOpen(true)}
                style={{ marginTop: '32px', padding: '16px 40px' }}
              >
                Cấp tài khoản ngay
              </button>
            </div>
          </div>
        ) : (
          rows.map(agency => {
            const debt = Number(agency.currentDebt);
            const limit = Math.max(Number(agency.creditLimit), 1);
            const usagePercent = Math.min((debt / limit) * 100, 100);
            const isCritical = debt > limit * 0.9;
            const isPending = agency.kycStatus !== 'VERIFIED';
            
            return (
              <div key={agency.id} className="col-4">
                <div className="card-premium hover-lift" style={{ 
                  padding: '0', display: 'flex', flexDirection: 'column', 
                  overflow: 'hidden', border: isPending ? '1px dashed #ef4444' : '1px solid #e2e8f0',
                  opacity: isPending ? 0.9 : 1
                }}>
                  {/* Status Bar */}
                  <div style={{ height: '6px', background: isPending ? '#ef4444' : (isCritical ? '#f59e0b' : '#10b981') }} />
                  
                  <div style={{ padding: '32px' }}>
                    <div className="justify-between" style={{ marginBottom: '28px', alignItems: 'flex-start' }}>
                      <div className="flex-col" style={{ gap: '4px' }}>
                         <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#0f172a' }}>{agency.name || "Chưa đặt tên"}</h3>
                         <div className="flex-row" style={{ gap: '6px' }}>
                            <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8' }}>ID: {agency.id.slice(0, 8).toUpperCase()}</span>
                         </div>
                      </div>
                      <div style={{ 
                        fontSize: '9px', fontWeight: '900', padding: '6px 12px', borderRadius: '8px',
                        background: isPending ? '#fef2f2' : '#f0fdf4',
                        color: isPending ? '#ef4444' : '#166534',
                        border: `1px solid ${isPending ? '#fee2e2' : '#dcfce7'}`,
                        letterSpacing: '0.5px'
                      }}>
                        {isPending ? 'ĐANG CHỜ DUYỆT' : 'ĐÃ XÁC MINH'}
                      </div>
                    </div>

                    <div className="flex-col" style={{ gap: '20px' }}>
                      <div className="justify-between" style={{ alignItems: 'flex-end' }}>
                         <div className="flex-col" style={{ gap: '4px' }}>
                            <label style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Công nợ hiện tại</label>
                            <p style={{ fontSize: '24px', fontWeight: '900', color: isCritical ? '#ef4444' : '#0f172a', letterSpacing: '-0.5px' }}>
                               {debt.toLocaleString()}<span style={{ fontSize: '14px', marginLeft: '4px', opacity: 0.4 }}>₫</span>
                            </p>
                         </div>
                         <div style={{ textAlign: 'right' }}>
                            <label style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Sử dụng</label>
                            <p style={{ fontSize: '16px', fontWeight: '900', color: isCritical ? '#ef4444' : '#64748b' }}>{usagePercent.toFixed(1)}%</p>
                         </div>
                      </div>

                      <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '10px', overflow: 'hidden' }}>
                         <div style={{ 
                           height: '100%', width: `${usagePercent}%`, 
                           background: isCritical ? '#ef4444' : '#10b981',
                           boxShadow: '0 0 12px rgba(16, 185, 129, 0.2)',
                           transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)'
                         }} />
                      </div>

                      <div className="justify-between" style={{ background: '#f8fafc', padding: '14px 20px', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                         <div className="flex-row" style={{ gap: '8px' }}>
                            <Wallet size={16} className="text-slate-400" />
                            <span style={{ fontSize: '12px', fontWeight: '700', color: '#64748b' }}>Hạn mức tín dụng</span>
                         </div>
                         <span style={{ fontSize: '16px', fontWeight: '900', color: '#0f172a' }}>{limit.toLocaleString()}₫</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '24px 32px', background: '#f8fafc', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '12px' }}>
                    {isPending ? (
                      <button 
                        onClick={() => handleApprove(agency)}
                        disabled={loadingId === agency.id}
                        className="btn-primary" 
                        style={{ flex: 1, padding: '12px', fontSize: '12px', fontWeight: '900', background: '#166534' }}
                      >
                        {loadingId === agency.id ? 'Đang xử lý...' : 'DUYỆT ĐẠI LÝ NGAY'}
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => setResetPwdUser({ id: agency.id, name: agency.name })}
                          style={{
                            height: "44px",
                            padding: "0 12px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                            fontSize: "11px",
                            fontWeight: 900,
                            border: "1px solid #cbd5e1",
                          }}
                          title="Cấp lại mật khẩu đại lý"
                        >
                          <KeyRound size={16} />
                          MK
                        </button>
                        <button 
                          className="btn-outline" 
                          onClick={() => setAdjustingAgency({ id: agency.id, name: agency.name, creditLimit: Number(agency.creditLimit) })}
                          style={{ flex: 1, height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '12px', fontWeight: '900', border: '1px solid #cbd5e1' }}
                        >
                          <TrendingUp size={16} />
                          ĐIỀU CHỈNH
                        </button>
                        <Link href={`/admin/inventory?agencyId=${agency.id}`} style={{ flex: 1 }}>
                          <button className="btn-primary" style={{ width: '100%', height: '44px', fontSize: '12px', fontWeight: '900' }}>
                            <Database size={16} />
                            KHO HÀNG
                          </button>
                        </Link>
                      </>
                    )}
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

      <ResetAgencyPasswordModal
        isOpen={!!resetPwdUser}
        onClose={() => setResetPwdUser(null)}
        user={resetPwdUser}
      />
    </>
  );
}

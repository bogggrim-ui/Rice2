import { auth } from "@/infrastructure/auth/auth";
import { registry } from "@/application/registry";
import { redirect } from "next/navigation";
import { 
  Shield, 
  CreditCard, 
  User, 
  Copy, 
  ChevronRight, 
  TrendingUp, 
  Clock, 
  Users as UsersIcon,
  Wallet,
  Activity,
  AlertCircle,
  Home,
  HelpCircle,
  FileText,
  CheckCircle2,
  Lock
} from "lucide-react";
import Link from "next/link";
import { RefillPredictor } from "@/components/analytics/RefillPredictor";
import { KycSubmission } from "@/components/marketplace/KycSubmission";
import { PayoutWidget } from "@/components/marketplace/PayoutWidget";
import { ReferralWidget } from "@/components/marketplace/ReferralWidget";
import { submitMemberVerificationRequestAction } from "@/app/actions/account";
import "./account.css";

const analyticsService = registry.analyticsService;
const refillService = registry.refillService;

const defaultStats = {
  balance: 0,
  pendingBalance: 0,
  networkSize: 0,
  totalEarned: 0,
};

const defaultRefill = {
  isEstimated: true as const,
  prediction: "Không tải được dự báo. Vui lòng thử lại sau.",
};

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = session.user.id;
  if (!userId) redirect("/login");

  const { prisma } = await import("@/infrastructure/database/client");
  let user: Awaited<ReturnType<typeof prisma.user.findUnique>>;
  try {
    user = await prisma.user.findUnique({ where: { id: userId } });
  } catch (err) {
    console.error("[AccountPage] prisma.user.findUnique:", err);
    return (
      <div className="account-container" style={{ padding: "48px 24px", maxWidth: 520, margin: "0 auto", textAlign: "center" }}>
        <h1 className="font-display-nexus" style={{ fontSize: "24px", fontWeight: 800, marginBottom: 12 }}>
          Không tải được tài khoản
        </h1>
        <p style={{ color: "#64748b", marginBottom: 16, lineHeight: 1.6 }}>
          Máy chủ không kết nối được cơ sở dữ liệu (PostgreSQL). Đây là lỗi cấu hình / hạ tầng, không phải do mật khẩu.
          Bạn vẫn có thể đang đăng nhập theo cookie — hãy <strong>đăng xuất</strong> rồi thử lại sau khi admin xử lý xong DB.
        </p>
        <p style={{ color: "#94a3b8", fontSize: "13px", marginBottom: 24, lineHeight: 1.5 }}>
          Admin: kiểm tra biến môi trường <code style={{ fontSize: "12px" }}>DATABASE_URL</code> / <code style={{ fontSize: "12px" }}>DIRECT_URL</code> trên host triển khai, firewall, và SSL (Neon/Supabase thường cần{" "}
          <code style={{ fontSize: "12px" }}>?sslmode=require</code>).
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", alignItems: "center" }}>
          <Link href="/logout" className="btn-primary" style={{ display: "inline-flex" }}>
            Đăng xuất
          </Link>
          <Link href="/login" style={{ color: "#14532d", fontWeight: 700, textDecoration: "underline" }}>
            Tới trang đăng nhập
          </Link>
          <Link href="/" style={{ color: "#64748b", fontWeight: 600 }}>
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }
  if (!user) redirect("/login");

  const settled = await Promise.allSettled([
    analyticsService.getMemberStats(userId),
    analyticsService.getDownlines(userId),
    analyticsService.getRecentCommissions(userId),
    refillService.getPredictedRefillDate(userId),
  ]);

  if (settled.some((r) => r.status === "rejected")) {
    for (const r of settled) {
      if (r.status === "rejected") console.error("[AccountPage] data load:", r.reason);
    }
  }

  const stats = settled[0].status === "fulfilled" ? settled[0].value : defaultStats;
  const downlines = settled[1].status === "fulfilled" ? settled[1].value : [];
  const recentCommissions = settled[2].status === "fulfilled" ? settled[2].value : [];
  const refillData = settled[3].status === "fulfilled" ? settled[3].value : defaultRefill;

  const supportHref = session.user.role === "ADMIN" ? "/admin/support" : "/help";

  return (
    <div className="account-container">
      {/* Background Decorative Elements */}
      <div className="light-leak light-leak-gold" />
      <div className="light-leak light-leak-green" />
      
      {/* Account Header Section */}
      <div className="account-header">
        <div className="flex-row" style={{ gap: '24px' }}>
          <div className="avatar-wrapper">
             <img 
               src={session.user.image || `https://ui-avatars.com/api/?name=${session.user.name}`} 
               alt="Avatar" 
               className="avatar-img"
             />
             <div className="verified-badge">
                <CheckCircle2 size={14} />
             </div>
          </div>
          <div className="flex-col" style={{ gap: '4px' }}>
            <div className="flex-row" style={{ gap: '12px' }}>
               <h1 className="font-display-nexus" style={{ fontSize: '32px', fontWeight: '800', color: '#0f172a', letterSpacing: '-1px' }}>
                  Chào {session.user.name?.split(' ')[0]}!
               </h1>
               <span className="status-pill success">
                  {session.user.role}
               </span>
            </div>
            <p style={{ color: '#64748b', fontWeight: '500', fontSize: '14px' }}>Hệ thống quản trị AgriSystem dành cho đối tác.</p>
          </div>
        </div>

        <ReferralWidget code={user?.referralCode || "CHƯA TẠO"} />
      </div>

      {user && user.role !== "OWNER" && user.role !== "ADMIN" && (
        <div className="glass-card" style={{ marginBottom: 24, padding: 20 }}>
          <h3 style={{ fontWeight: 800, marginBottom: 8 }}>Xác minh thành viên (Owner duyệt)</h3>
          <p style={{ fontSize: 14, color: "#64748b", marginBottom: 12 }}>
            Trạng thái hiện tại: <strong>{user.memberVerificationStatus ?? "NONE"}</strong>. Gửi hồ sơ để Owner xem xét trước khi cấp quyền quản trị.
          </p>
          <form action={submitMemberVerificationRequestAction} style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <input name="notes" placeholder="Ghi chú (tuỳ chọn)" className="account-input" style={{ flex: 1, minWidth: 200 }} />
            <button type="submit" className="btn-primary">
              Gửi yêu cầu xác minh
            </button>
          </form>
        </div>
      )}

      <div className="dashboard-grid">
        {/* Main Workspace */}
        <div className="col-8">
          <div className="flex-col" style={{ gap: '32px' }}>
             
             {/* Dynamic Stats Row */}
             <div className="stat-grid-3">
                <MemberStat 
                  label="Số Dư Khả Dụng" 
                  value={stats.balance} 
                  icon={<Wallet size={20} />} 
                  color="#14532d" 
                  bg="#f0fdf4"
                />
                <MemberStat 
                  label="Đang Chờ Duyệt" 
                  value={stats.pendingBalance} 
                  icon={<Clock size={20} />} 
                  color="#d97706" 
                  bg="#fffbeb"
                />
                <MemberStat 
                  label="Tổng Thu Nhập" 
                  value={stats.totalEarned} 
                  icon={<TrendingUp size={20} />} 
                  color="#3b82f6" 
                  bg="#eff6ff"
                />
             </div>

             {/* KYC Protocol Card */}
             <div className="card-premium" style={{ background: '#f8fafc', border: '1px dashed #cbd5e1' }}>
                <KycSubmission currentStatus={user?.kycStatus || "NONE"} />
             </div>

             {/* Network & Activity Grid */}
             <div className="dashboard-grid" style={{ marginTop: 0 }}>
                <div className="col-6">
                   <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
                      <div className="justify-between" style={{ padding: '20px 24px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                         <div className="flex-row">
                            <UsersIcon size={16} className="text-accent" />
                            <h3 className="section-label" style={{ marginBottom: 0 }}>Thành Viên Mới</h3>
                         </div>
                      </div>
                      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', minHeight: '300px' }}>
                         {downlines.length === 0 ? (
                            <EmptyState icon={<UsersIcon size={40} />} text="Bạn chưa có thành viên nào trong mạng lưới." />
                         ) : (
                            downlines.map(d => (
                              <div key={d.id} className="member-list-item">
                                 <div className="flex-row" style={{ gap: '12px' }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'white', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '900', color: '#14532d' }}>
                                       {(d.name || "User").slice(0, 2).toUpperCase()}
                                    </div>
                                    <div className="flex-col" style={{ gap: '2px' }}>
                                       <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>{d.name}</span>
                                       <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: '600' }}>{new Date(d.createdAt).toLocaleDateString()}</span>
                                    </div>
                                 </div>
                                 <span className="status-pill success" style={{ fontSize: '9px' }}>{d.role}</span>
                              </div>
                            ))
                         )}
                      </div>
                   </div>
                </div>

                <div className="col-6">
                   <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
                      <div className="justify-between" style={{ padding: '20px 24px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                         <div className="flex-row">
                            <Activity size={16} className="text-accent" />
                            <h3 className="section-label" style={{ marginBottom: 0 }}>Hoa Hồng Gần Đây</h3>
                         </div>
                      </div>
                      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', minHeight: '300px' }}>
                         {recentCommissions.length === 0 ? (
                            <EmptyState icon={<Activity size={40} />} text="Chưa có dữ liệu hoa hồng gần đây." />
                         ) : (
                            recentCommissions.map(c => (
                              <div key={c.id} className="member-list-item">
                                 <div className="flex-col" style={{ gap: '2px' }}>
                                    <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>Đơn hàng #{c.order?.orderNumber ?? "—"}</span>
                                    <span style={{ fontSize: '10px', color: '#14532d', fontWeight: '800' }}>Cấp độ F{c.level}</span>
                                 </div>
                                 <span className="font-display-nexus" style={{ fontSize: '14px', fontWeight: '900', color: '#14532d' }}>+{Number(c.amount).toLocaleString()}₫</span>
                              </div>
                            ))
                         )}
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>

        {/* Sidebar Panel */}
        <div className="col-4">
           <div className="flex-col" style={{ gap: '32px' }}>
              
              <div className="card-premium">
                 <h3 className="flex-row font-display-nexus" style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a', marginBottom: '24px', gap: '10px' }}>
                    <Shield size={18} className="text-accent" />
                    THÔNG TIN CÁ NHÂN
                 </h3>
                 <form className="flex-col" style={{ gap: '20px' }}>
                    <div className="flex-col" style={{ gap: '8px' }}>
                       <label className="section-label">Họ và tên</label>
                       <input 
                         type="text" 
                         defaultValue={user?.name || ""} 
                         className="input-premium"
                       />
                    </div>
                    
                    <div className="bank-section">
                       <label className="bank-label">
                          <CreditCard size={14} />
                          THÔNG TIN NGÂN HÀNG
                       </label>
                       <div className="flex-col" style={{ gap: '12px' }}>
                          <input placeholder="Tên Ngân hàng" defaultValue={user?.bankName || ""} className="input-premium" />
                          <input placeholder="Số tài khoản" defaultValue={user?.bankAccountNumber || ""} className="input-premium" />
                          <input placeholder="Chủ tài khoản" defaultValue={user?.bankAccountOwner || ""} className="input-premium" />
                       </div>
                    </div>

                    <RefillPredictor data={refillData} />

                    <div style={{ marginTop: '20px' }}>
                       <PayoutWidget 
                         balance={Number(user?.balance || 0)} 
                         kycStatus={user?.kycStatus || "NONE"}
                         hasBankInfo={!!(user?.bankAccountNumber && user?.bankName)}
                       />
                    </div>
                 </form>
              </div>

              {/* Utility Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}>
                  <Link href="/account/security" className="footer-utility-btn" style={{ background: '#1e293b', color: 'white' }}>
                     <Lock size={14} />
                     <span>Đổi mật khẩu</span>
                  </Link>
                  <Link href="/account/security" className="footer-utility-btn">
                     <Shield size={14} />
                     <span>Bảo mật</span>
                  </Link>
                  <Link href="/" className="footer-utility-btn">
                     <Home size={14} />
                     <span>Trang chủ</span>
                  </Link>
                  <Link href={supportHref} className="footer-utility-btn">
                     <HelpCircle size={14} />
                     <span>Hỗ trợ</span>
                  </Link>
              </div>

              {/* Danger Zone */}
              <div className="danger-card">
                 <div className="flex-row" style={{ gap: '10px', color: '#e11d48', marginBottom: '12px' }}>
                    <AlertCircle size={16} />
                    <span className="section-label" style={{ color: '#e11d48', marginBottom: 0 }}>Khu Vực Nguy Hiểm</span>
                 </div>
                 <button className="btn-danger-outline">
                    XÓA TÀI KHOẢN
                 </button>
              </div>

           </div>
        </div>
      </div>
    </div>
  );
}

interface MemberStatProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  bg: string;
}

function MemberStat({ label, value, icon, color, bg }: MemberStatProps) {
  return (
    <div className="card-premium" style={{ borderLeft: `4px solid ${color}`, padding: '24px' }}>
       <div className="justify-between" style={{ marginBottom: '16px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: bg, color: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
             {icon}
          </div>
          <span className="section-label" style={{ marginBottom: 0 }}>{label}</span>
       </div>
       <div className="flex-row" style={{ alignItems: 'flex-end', gap: '4px' }}>
          <span className="font-display-nexus" style={{ fontSize: '26px', fontWeight: '900', color: '#0f172a' }}>{Number(value).toLocaleString()}</span>
          {typeof value === 'number' && <span style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', marginBottom: '4px' }}>₫</span>}
       </div>
    </div>
  );
}

interface EmptyStateProps {
  icon: React.ReactNode;
  text: string;
}

function EmptyState({ icon, text }: EmptyStateProps) {
   return (
      <div className="flex-col" style={{ alignItems: 'center', justifyContent: 'center', padding: '60px 0', opacity: 0.3, textAlign: 'center' }}>
         <div style={{ marginBottom: '16px' }}>{icon}</div>
         <p className="section-label" style={{ maxWidth: '200px', marginBottom: 0 }}>{text}</p>
      </div>
   );
}




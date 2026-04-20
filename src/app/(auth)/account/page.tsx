import { auth } from "@/infrastructure/auth/auth";
import { AnalyticsService } from "@/application/use-cases/AnalyticsService";
import { redirect } from "next/navigation";
import { Shield, CreditCard } from "lucide-react";
import { RefillService } from "@/application/services/RefillService";
import { RefillPredictor } from "@/components/analytics/RefillPredictor";
import { KycSubmission } from "@/components/marketplace/KycSubmission";
import { PayoutWidget } from "@/components/marketplace/PayoutWidget";
import "../auth.css";

const analyticsService = new AnalyticsService();
const refillService = new RefillService();

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const stats = await analyticsService.getMemberStats(session.user.id!);
  const downlines = await analyticsService.getDownlines(session.user.id!);
  const recentCommissions = await analyticsService.getRecentCommissions(session.user.id!);
  const refillData = await refillService.getPredictedRefillDate(session.user.id!);

  // Re-fetch user to get referral code and bank info
  const { prisma } = await import("@/infrastructure/database/client");
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });

  return (
    <div className="account-container">
      <div className="account-header">
        <div className="profile-hero">
          <img src={session.user.image || `https://ui-avatars.com/api/?name=${session.user.name}`} alt="Avatar" />
          <div>
            <h1>Chào, {session.user.name}</h1>
            <span className="role-badge">{session.user.role}</span>
          </div>
        </div>
        
        <div className="referral-box">
          <label>Mã giới thiệu của bạn</label>
          <div className="code-row">
            <code>{user?.referralCode || "Chưa tạo"}</code>
            <button className="btn-copy">Sao chép link</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
           <div className="stats-grid">
              <div className="stat-card gold">
                <label>Số dư khả dụng</label>
                <span className="val">{stats.balance.toLocaleString()}đ</span>
              </div>
              <div className="stat-card blue">
                <label>Đang chờ duyệt</label>
                <span className="val">{stats.pendingBalance.toLocaleString()}đ</span>
              </div>
              <div className="stat-card green">
                <label>Tổng thu nhập</label>
                <span className="val">{stats.totalEarned.toLocaleString()}đ</span>
              </div>
              <div className="stat-card purple">
                <label>Mạng lưới</label>
                <span className="val">{stats.networkSize} thành viên</span>
              </div>
           </div>

           {/* KYC Section */}
           <KycSubmission currentStatus={user?.kycStatus || "NONE"} />

           <div className="history-grid">
              <div className="history-section">
                <h3>Thành viên mới trong mạng lưới</h3>
                <div className="list-card">
                  {downlines.length === 0 ? (
                    <p className="empty">Bạn chưa có thành viên nào.</p>
                  ) : (
                    downlines.map(d => (
                      <div key={d.id} className="list-item">
                        <div className="d-info">
                          <span>{d.name}</span>
                          <small>{new Date(d.createdAt).toLocaleDateString()}</small>
                        </div>
                        <span className="d-role">{d.role}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="history-section">
                <h3>Hoa hồng gần đây</h3>
                <div className="list-card">
                  {recentCommissions.length === 0 ? (
                    <p className="empty">Chưa có dữ liệu hoa hồng.</p>
                  ) : (
                    recentCommissions.map(c => (
                      <div key={c.id} className="list-item">
                        <div className="d-info">
                          <span>Đơn hàng #{c.order.orderNumber}</span>
                          <small>Cấp độ F{c.level}</small>
                        </div>
                        <span className="c-amt">+{Number(c.amount).toLocaleString()}đ</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
           </div>
        </div>

        {/* Profile Settings Sidepane */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 h-fit">
           <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
             <Shield className="text-blue-500" />
             Thông tin cá nhân
           </h3>
           <form className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Họ và tên</label>
                <input type="text" name="name" defaultValue={user?.name || ""} className="w-full mt-1 p-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm" />
              </div>
              
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <label className="text-xs font-bold text-blue-500 uppercase flex items-center gap-2 mb-3">
                  <CreditCard size={14} />
                  Thông tin Ngân hàng
                </label>
                <div className="space-y-3">
                  <input type="text" placeholder="Tên Ngân hàng" defaultValue={user?.bankName || ""} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm placeholder:text-slate-400" />
                  <input type="text" placeholder="Số tài khoản" defaultValue={user?.bankAccountNumber || ""} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm placeholder:text-slate-400" />
                  <input type="text" placeholder="Chủ tài khoản" defaultValue={user?.bankAccountOwner || ""} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm placeholder:text-slate-400" />
                </div>
              </div>

              <div className="pt-6">
                <RefillPredictor data={refillData} />
              </div>

              <div className="pt-8 mt-8 border-t border-slate-100 dark:border-slate-800">
                <PayoutWidget 
                  balance={Number(user?.balance || 0)} 
                  kycStatus={user?.kycStatus || "NONE"}
                  hasBankInfo={!!(user?.bankAccountNumber && user?.bankName)}
                />
              </div>
           </form>

           <div className="mt-12 bg-red-50 dark:bg-red-900/10 p-6 rounded-2xl">
             <h4 className="text-xs font-black text-red-500 uppercase mb-4 tracking-widest">Khu vực nguy hiểm</h4>
             <button className="w-full py-3 text-red-600 text-xs font-bold border border-red-200 dark:border-red-900/30 rounded-xl hover:bg-red-100 transition-colors">
               Xóa tài khoản
             </button>
           </div>
        </div>
      </div>
    </div>
  );
}
    </div>
  );
}

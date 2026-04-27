import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { Shield, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { GeneralChangePasswordForm } from "@/components/auth/GeneralChangePasswordForm";
import "../account.css";

export default async function SecurityPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="account-container">
      {/* Background Decorative Elements */}
      <div className="light-leak light-leak-gold" />
      
      <div className="account-header">
        <div className="flex-col" style={{ gap: '16px' }}>
          <Link href="/account" className="flex-row" style={{ gap: '8px', color: '#64748b', fontSize: '13px', fontWeight: '800', textDecoration: 'none' }}>
            <ChevronLeft size={16} />
            QUAY LẠI TÀI KHOẢN
          </Link>
          <div className="flex-row" style={{ gap: '16px' }}>
             <div style={{ width: '48px', height: '48px', background: '#f0fdf4', color: '#14532d', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Shield size={24} />
             </div>
             <div className="flex-col" style={{ gap: '4px' }}>
                <h1 className="font-display-nexus" style={{ fontSize: '28px', fontWeight: '900', color: '#0f172a' }}>Thiết Lập Bảo Mật</h1>
                <p style={{ color: '#64748b', fontWeight: '600', fontSize: '14px' }}>Quản lý thông tin đăng nhập và xác thực tài khoản.</p>
             </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-6">
           <div className="card-premium" style={{ padding: '40px' }}>
              <GeneralChangePasswordForm />
           </div>
        </div>

        <div className="col-6">
           <div className="card-premium" style={{ background: '#f8fafc', border: '1px dashed #cbd5e1' }}>
              <h3 className="section-label" style={{ color: '#0f172a' }}>Nhật ký bảo mật</h3>
              <p style={{ fontSize: '13px', color: '#64748b', marginTop: '8px' }}>Tính năng đang được phát triển. Bạn sẽ sớm có thể xem lịch sử đăng nhập và các thay đổi quan trọng đối với tài khoản.</p>
              
              <div style={{ marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                 <div className="member-list-item" style={{ opacity: 0.5 }}>
                    <div className="flex-col">
                       <span style={{ fontSize: '12px', fontWeight: '800' }}>Thay đổi mật khẩu lần cuối</span>
                       <span style={{ fontSize: '10px' }}>Chưa có dữ liệu</span>
                    </div>
                 </div>
                 <div className="member-list-item" style={{ opacity: 0.5 }}>
                    <div className="flex-col">
                       <span style={{ fontSize: '12px', fontWeight: '800' }}>Đăng nhập gần nhất</span>
                       <span style={{ fontSize: '10px' }}>{new Date().toLocaleString()} (Trình duyệt hiện tại)</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

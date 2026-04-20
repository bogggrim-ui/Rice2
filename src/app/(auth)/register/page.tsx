import { auth } from "@/infrastructure/auth/auth";
import { submitRegistrationAction } from "@/app/actions/onboarding";
import { redirect } from "next/navigation";
import "../auth.css";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/login");

  const { ref } = await searchParams;

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Tham gia mạng lưới</h1>
          <p>Đăng ký trở thành Đối tác hoặc Đại lý của Rice ERP</p>
        </div>

        <form action={submitRegistrationAction} className="auth-form">
          <div className="input-group text-slate-800 dark:text-slate-200">
            <label>Mã giới thiệu (nếu có)</label>
            <input 
              name="referralCode" 
              defaultValue={ref || ""} 
              placeholder="Ví dụ: RICE8888" 
              className={`auth-input ${ref ? "border-amber-500" : ""}`}
            />
            {ref && <span className="ref-hint text-[10px] text-amber-500 font-bold mt-1">Đang đăng ký qua mã: {ref}</span>}
          </div>

          <div className="input-group text-slate-800 dark:text-slate-200">
            <label>Số điện thoại</label>
            <input name="phone" type="tel" placeholder="090..." className="auth-input" required />
          </div>

          <div className="input-group text-slate-800 dark:text-slate-200">
            <label>Mã số thuế (KYC)</label>
            <input name="taxId" placeholder="Mã số thuế doanh nghiệp/cá nhân" className="auth-input" required />
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl text-[10px] text-slate-500 leading-relaxed">
            Bằng cách đăng ký, bạn đồng ý với các điều khoản vận hành và chính sách hoa hồng của Rice ERP. Thông tin của bạn sẽ được bảo mật tuyệt đối.
          </div>

          <button type="submit" className="btn-auth">Gửi yêu cầu đăng ký</button>
        </form>
      </div>
    </div>
  );
}

import { OnboardingService } from "@/application/use-cases/OnboardingService";
import { approveKycAction } from "@/app/actions/onboarding";
import "../../admin.css";

const onboardingService = new OnboardingService();

export default async function AdminKycPage() {
  const pendingUsers = await onboardingService.getPendingKyc();

  return (
    <div className="admin-container">
      <div className="flex flex-col gap-2 mb-8">
        <h1>Phê duyệt định danh (KYC)</h1>
        <p className="text-slate-500">Duyệt các yêu cầu tham gia mạng lưới Đối tác và Đại lý</p>
      </div>

      <div className="table-card">
        {pendingUsers.length === 0 ? (
          <div className="p-12 text-center text-slate-500">Không có yêu cầu chờ xử lý.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Ngày yêu cầu</th>
                <th>Tên người dùng</th>
                <th>Email</th>
                <th>Số điện thoại</th>
                <th>Mã số thuế</th>
                <th>Thao tác duyệt</th>
              </tr>
            </thead>
            <tbody>
              {pendingUsers.map((u) => (
                <tr key={u.id}>
                  <td className="text-sm">{u.createdAt.toLocaleDateString("vi-VN")}</td>
                  <td className="font-bold">{u.name}</td>
                  <td className="text-sm opacity-70">{u.email}</td>
                  <td className="text-sm">{u.phone}</td>
                  <td><code>{(u as any).kycIdNumber}</code></td>
                  <td>
                    <div className="action-row">
                      <form action={async (formData) => { "use server"; await approveKycAction(formData); }}>
                        <input type="hidden" name="userId" value={u.id} />
                        <input type="hidden" name="role" value="PARTNER" />
                        <button type="submit" className="btn-admin btn-admin-primary">Duyệt Partner</button>
                      </form>
                      <form action={async (formData) => { "use server"; await approveKycAction(formData); }}>
                        <input type="hidden" name="userId" value={u.id} />
                        <input type="hidden" name="role" value="AGENCY" />
                        <button type="submit" className="btn-admin btn-admin-primary bg-sky-600">Duyệt Agency</button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

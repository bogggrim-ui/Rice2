import {
  listPendingVerificationsAction,
  listVerifiedUsersForAdminGrantAction,
  ownerReviewVerificationAction,
  ownerGrantAdminToVerifiedUserAction,
} from "@/app/actions/owner";
import { MemberVerificationReviewDecision } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function OwnerVerificationsPage() {
  const pending = await listPendingVerificationsAction();
  const verified = await listVerifiedUsersForAdminGrantAction();

  return (
    <div className="admins-container" style={{ maxWidth: 1100 }}>
      <h1 className="page-title">Xác minh thành viên</h1>
      <p className="page-subtitle" style={{ marginBottom: 24 }}>
        Owner duyệt hồ sơ (PENDING → VERIFIED / REJECTED), sau đó cấp quyền ADMIN cho người đã VERIFIED.
      </p>

      <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>Chờ duyệt</h2>
      <div className="card-glass overflow-hidden" style={{ marginBottom: 32 }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Người dùng</th>
              <th>Email</th>
              <th>Trạng thái</th>
              <th>Duyệt</th>
            </tr>
          </thead>
          <tbody>
            {pending.length === 0 ? (
              <tr>
                <td colSpan={4}>Không có hồ sơ chờ duyệt.</td>
              </tr>
            ) : (
              pending.map((p: any) => (
                <tr key={p.id}>
                  <td>{p.user?.name}</td>
                  <td>{p.user?.email ?? p.user?.phone}</td>
                  <td>{p.status}</td>
                  <td>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <form action={ownerReviewVerificationAction}>
                        <input type="hidden" name="profileId" value={p.id} />
                        <input type="hidden" name="decision" value={MemberVerificationReviewDecision.VERIFY} />
                        <button type="submit" className="btn-primary" style={{ padding: "8px 12px" }}>
                          Xác minh OK
                        </button>
                      </form>
                      <form action={ownerReviewVerificationAction}>
                        <input type="hidden" name="profileId" value={p.id} />
                        <input type="hidden" name="decision" value={MemberVerificationReviewDecision.REJECT} />
                        <input name="reasonText" placeholder="Lý do từ chối" style={{ padding: 8, marginRight: 8 }} />
                        <button type="submit" className="btn-icon text-danger">
                          Từ chối
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>Đã VERIFIED — cấp ADMIN</h2>
      <div className="card-glass overflow-hidden">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Người dùng</th>
              <th>Email</th>
              <th>Role hiện tại</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {verified.length === 0 ? (
              <tr>
                <td colSpan={4}>Chưa có tài khoản VERIFIED chờ cấp ADMIN.</td>
              </tr>
            ) : (
              verified.map((u: any) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email ?? u.phone}</td>
                  <td>{u.role}</td>
                  <td>
                    <form action={ownerGrantAdminToVerifiedUserAction.bind(null, u.id)}>
                      <button type="submit" className="btn-primary" style={{ padding: "8px 12px" }}>
                        Cấp quyền ADMIN
                      </button>
                    </form>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

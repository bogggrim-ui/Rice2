import { getAdminsAction, toggleAdminStatusAction } from "@/app/actions/owner";
import { Shield, Mail, Calendar, UserCheck, UserX } from "lucide-react";

import AdminForm from "./_components/AdminForm";
import AdminRowActions from "./_components/AdminRowActions";

export default async function OwnerAdminsPage() {
  const admins = await getAdminsAction();

  return (
    <div className="admins-container">
      <div className="owner-admins-toolbar">
        <div className="owner-admins-toolbar-title">
          <h1 className="page-title">Quản Lý Admin</h1>
          <p className="page-subtitle">
            Thêm mới hoặc quản lý quyền truy cập của các Quản trị viên.
          </p>
        </div>

        <div className="owner-admins-form-wrap">
          <AdminForm />
        </div>
      </div>

      <div className="card-glass overflow-hidden">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Quản Trị Viên</th>
              <th>Email</th>
              <th>Ngày Tham Gia</th>
              <th>Trạng Thái</th>
              <th>Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {admins.length === 0 ? (
              <tr className="owner-table-empty">
                <td colSpan={5}>
                  Chưa có quản trị viên. Dùng form bên trên để tạo tài khoản
                  đầu tiên.
                </td>
              </tr>
            ) : (
              admins.map((admin: any) => (
                <tr key={admin.id}>
                  <td>
                    <div className="flex-row gap-3 items-center">
                      <div className="avatar-sm bg-slate-200">
                        <Shield size={16} />
                      </div>
                      <span className="font-bold">{admin.name}</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex-row gap-2 items-center text-muted">
                      <Mail size={14} /> {admin.email}
                    </div>
                  </td>
                  <td>
                    <div className="flex-row gap-2 items-center text-muted">
                      <Calendar size={14} />{" "}
                      {new Date(admin.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge-${admin.status === "APPROVED" ? "success" : "danger"}`}
                    >
                      {admin.status === "APPROVED"
                        ? "Hoạt động"
                        : "Đã khóa"}
                    </span>
                  </td>
                  <td>
                    <div className="owner-admin-actions-row">
                      <form
                        action={toggleAdminStatusAction.bind(
                          null,
                          admin.id,
                          admin.status
                        )}
                      >
                        <button
                          type="submit"
                          className={`btn-icon ${admin.status === "APPROVED" ? "text-danger" : "text-success"}`}
                          title={
                            admin.status === "APPROVED"
                              ? "Khóa tài khoản"
                              : "Mở khóa"
                          }
                          aria-label={
                            admin.status === "APPROVED"
                              ? "Khóa tài khoản"
                              : "Mở khóa tài khoản"
                          }
                        >
                          {admin.status === "APPROVED" ? (
                            <UserX size={18} />
                          ) : (
                            <UserCheck size={18} />
                          )}
                        </button>
                      </form>
                      <div className="owner-admin-actions-secondary">
                        <AdminRowActions
                          adminId={admin.id}
                          adminName={admin.name}
                        />
                      </div>
                    </div>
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

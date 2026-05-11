import { getAdminsAction, toggleAdminStatusAction } from "@/app/actions/owner";
import { Shield, Mail, Calendar, UserCheck, UserX } from "lucide-react";

import AdminForm from "./_components/AdminForm";
import AdminRowActions from "./_components/AdminRowActions";

export default async function OwnerAdminsPage() {
  const admins = await getAdminsAction();

  return (
    <div className="admins-container">
      <div className="flex-row justify-between items-end mb-10">
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#0f172a', marginBottom: '8px' }}>Quản Lý Admin</h1>
          <p style={{ color: '#64748b', fontSize: '16px' }}>Thêm mới hoặc quản lý quyền truy cập của các Quản trị viên.</p>
        </div>
        
        <AdminForm />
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
            {admins.map((admin: any) => (
              <tr key={admin.id}>
                <td>
                  <div className="flex-row gap-3 items-center">
                    <div className="avatar-sm bg-slate-200"><Shield size={16} /></div>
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
                    <Calendar size={14} /> {new Date(admin.createdAt).toLocaleDateString()}
                  </div>
                </td>
                <td>
                  <span className={`badge-${admin.status === 'APPROVED' ? 'success' : 'danger'}`}>
                    {admin.status === 'APPROVED' ? 'Hoạt động' : 'Đã khóa'}
                  </span>
                </td>
                <td>
                  <div className="flex-row gap-3 items-center flex-wrap">
                    <form action={toggleAdminStatusAction.bind(null, admin.id, admin.status)}>
                      <button
                        type="submit"
                        className={`btn-icon ${admin.status === "APPROVED" ? "text-danger" : "text-success"}`}
                        title={admin.status === "APPROVED" ? "Khóa tài khoản" : "Mở khóa"}
                      >
                        {admin.status === "APPROVED" ? (
                          <UserX size={18} />
                        ) : (
                          <UserCheck size={18} />
                        )}
                      </button>
                    </form>
                    <AdminRowActions adminId={admin.id} adminName={admin.name} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}



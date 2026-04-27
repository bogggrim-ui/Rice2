import { getAdminsAction, createAdminAction, toggleAdminStatusAction } from "@/app/actions/owner";
import { 
  UserPlus, 
  Shield, 
  MoreVertical,
  Mail,
  Calendar,
  UserCheck,
  UserX
} from "lucide-react";

export default async function OwnerAdminsPage() {
  const admins = await getAdminsAction();

  return (
    <div className="admins-container">
      <div className="flex-row justify-between items-end mb-10">
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#0f172a', marginBottom: '8px' }}>Quản Lý Admin</h1>
          <p style={{ color: '#64748b', fontSize: '16px' }}>Thêm mới hoặc quản lý quyền truy cập của các Quản trị viên.</p>
        </div>
        
        {/* Create Admin Form Trigger (Simplified for now as a static section) */}
        <div className="card-glass p-6" style={{ width: '400px' }}>
          <h3 className="font-bold mb-4 flex items-center gap-2"><UserPlus size={18} /> Thêm Admin Mới</h3>
          <form action={createAdminAction} className="flex-col gap-3">
            <input name="name" type="text" placeholder="Họ và tên" className="form-input" required />
            <input name="email" type="email" placeholder="Email" className="form-input" required />
            <div className="flex-col gap-1">
              <input name="password" type="password" placeholder="Mật khẩu" className="form-input" required />
              <p style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                * Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.
              </p>
            </div>
            <button type="submit" className="btn-primary w-full mt-2">Tạo Tài Khoản</button>
          </form>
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
                  <form action={toggleAdminStatusAction.bind(null, admin.id, admin.status)}>
                    <button type="submit" className={`btn-icon ${admin.status === 'APPROVED' ? 'text-danger' : 'text-success'}`} title={admin.status === 'APPROVED' ? 'Khóa tài khoản' : 'Mở khóa'}>
                      {admin.status === 'APPROVED' ? <UserX size={18} /> : <UserCheck size={18} />}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}



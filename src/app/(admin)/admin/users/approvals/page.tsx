"use client";

import { useState, useEffect } from "react";
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Search, 
  Filter, 
  MoreVertical,
  Shield,
  Briefcase,
  UserCheck,
  Loader2,
  Mail,
  Calendar,
  AlertCircle
} from "lucide-react";
import { approveUser, rejectUser, getPendingUsers, getUnassignedPendingUsers } from "@/app/actions/admin";
import "./approvals.css";

export default function ApprovalsPage() {
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [unassignedUsers, setUnassignedUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [pending, unassigned] = await Promise.all([
        getPendingUsers(),
        getUnassignedPendingUsers()
      ]);
      setPendingUsers(pending);
      setUnassignedUsers(unassigned);
    } catch (error) {
      console.error("Failed to fetch approvals:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (userId: string) => {
    setProcessingId(userId);
    try {
      await approveUser(userId);
      await fetchData();
    } catch (error) {
      alert("Lỗi khi duyệt người dùng");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (userId: string) => {
    setProcessingId(userId);
    try {
      await rejectUser(userId);
      await fetchData();
    } catch (error) {
      alert("Lỗi khi từ chối người dùng");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex-center" style={{ height: '80vh' }}>
        <Loader2 className="animate-spin" size={48} color="#14532d" />
      </div>
    );
  }

  return (
    <div className="approvals-container animate-fade-in">
      <header className="approvals-header">
        <div className="flex-col">
          <div className="flex-row" style={{ gap: '12px', marginBottom: '8px' }}>
            <div className="icon-box-primary">
              <Shield size={24} />
            </div>
            <h1 className="font-display-nexus" style={{ fontSize: '32px', fontWeight: '800' }}>Phê duyệt Đối tác</h1>
          </div>
          <p style={{ color: '#64748b', fontWeight: '500' }}>Quản lý và xét duyệt yêu cầu tham gia mạng lưới từ Đại lý và CTV.</p>
        </div>

        <div className="flex-row" style={{ gap: '16px' }}>
          <div className="search-bar">
            <Search size={18} />
            <input type="text" placeholder="Tìm kiếm đối tác..." />
          </div>
          <button className="btn-filter">
            <Filter size={18} />
            Lọc
          </button>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon pending"><Clock size={24} /></div>
          <div className="flex-col">
            <span className="stat-value">{pendingUsers.length}</span>
            <span className="stat-label">Chờ duyệt (Trực tiếp)</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon unassigned"><AlertCircle size={24} /></div>
          <div className="flex-col">
            <span className="stat-value">{unassignedUsers.length}</span>
            <span className="stat-label">Chờ duyệt (Hệ thống)</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon success"><UserCheck size={24} /></div>
          <div className="flex-col">
            <span className="stat-value">--</span>
            <span className="stat-label">Đã duyệt tháng này</span>
          </div>
        </div>
      </div>

      <div className="flex-col" style={{ gap: '32px' }}>
        <section>
          <h2 className="section-title">Yêu cầu trực tiếp (Qua mã giới thiệu của bạn)</h2>
          <div className="table-wrapper">
            {pendingUsers.length === 0 ? (
              <EmptyState message="Không có yêu cầu nào đang chờ xử lý trực tiếp." />
            ) : (
              <table className="approvals-table">
                <thead>
                  <tr>
                    <th>Đối tác</th>
                    <th>Vai trò</th>
                    <th>Thông tin liên hệ</th>
                    <th>Ngày đăng ký</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingUsers.map(user => (
                    <UserRow 
                      key={user.id} 
                      user={user} 
                      onApprove={handleApprove} 
                      onReject={handleReject}
                      isProcessing={processingId === user.id}
                    />
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section>
          <h2 className="section-title">Yêu cầu hệ thống (Chưa gán Admin)</h2>
          <div className="table-wrapper">
            {unassignedUsers.length === 0 ? (
              <EmptyState message="Không có yêu cầu hệ thống nào đang chờ." />
            ) : (
              <table className="approvals-table">
                <thead>
                  <tr>
                    <th>Đối tác</th>
                    <th>Vai trò</th>
                    <th>Thông tin liên hệ</th>
                    <th>Ngày đăng ký</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {unassignedUsers.map(user => (
                    <UserRow 
                      key={user.id} 
                      user={user} 
                      onApprove={handleApprove} 
                      onReject={handleReject}
                      isProcessing={processingId === user.id}
                    />
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function UserRow({ user, onApprove, onReject, isProcessing }: any) {
  return (
    <tr>
      <td>
        <div className="flex-row" style={{ gap: '12px' }}>
          <div className="avatar">{user.name?.[0] || 'U'}</div>
          <div className="flex-col">
            <span style={{ fontWeight: '700', color: '#0f172a' }}>{user.name}</span>
            <span style={{ fontSize: '12px', color: '#64748b' }}>ID: {user.id.slice(0,8)}</span>
          </div>
        </div>
      </td>
      <td>
        <div className={`role-badge ${user.role.toLowerCase()}`}>
          {user.role === 'AGENCY' ? <Briefcase size={14} /> : <Users size={14} />}
          {user.role}
        </div>
      </td>
      <td>
        <div className="flex-col" style={{ gap: '4px' }}>
          <div className="flex-row" style={{ gap: '6px', fontSize: '13px', color: '#475569' }}>
            <Mail size={14} /> {user.email}
          </div>
        </div>
      </td>
      <td>
        <div className="flex-row" style={{ gap: '6px', fontSize: '13px', color: '#475569' }}>
          <Calendar size={14} /> {new Date(user.createdAt).toLocaleDateString('vi-VN')}
        </div>
      </td>
      <td>
        <div className="flex-row" style={{ gap: '8px' }}>
          <button 
            onClick={() => onApprove(user.id)} 
            disabled={isProcessing}
            className="btn-action approve"
          >
            {isProcessing ? <Loader2 className="animate-spin" size={14} /> : <CheckCircle size={16} />}
            Duyệt
          </button>
          <button 
            onClick={() => onReject(user.id)} 
            disabled={isProcessing}
            className="btn-action reject"
          >
            {isProcessing ? <Loader2 className="animate-spin" size={14} /> : <XCircle size={16} />}
            Từ chối
          </button>
          <button className="btn-icon-more">
            <MoreVertical size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Clock size={32} /></div>
      <p>{message}</p>
    </div>
  );
}

export const runtime = 'edge';

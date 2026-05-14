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
  AlertCircle,
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  ShieldCheck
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
      const res = await approveUser(userId);
      if (!res.success) {
        alert(res.error);
        return;
      }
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
      const res = await rejectUser(userId);
      if (!res.success) {
        alert(res.error);
        return;
      }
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
        <Loader2 className="animate-spin" size={48} color="var(--color-primary)" />
      </div>
    );
  }

  return (
    <div className="flex-col" style={{ gap: '48px' }}>
      {/* Header Section */}
      <header className="flex-row-responsive animate-reveal" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div className="flex-col" style={{ gap: '12px' }}>
          <div className="status-pill premium">
            <Users size={12} style={{ marginRight: '6px' }} />
            Security Protocol
          </div>
          <h1 className="header-title" style={{ fontWeight: '900', color: 'var(--color-text-primary)', letterSpacing: '-0.03em', lineHeight: '1.1' }}>
            Phê duyệt <span style={{ color: 'var(--color-primary)' }}>Đối tác mới</span>
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontWeight: '600', fontSize: '15px', marginTop: '8px' }}>
            Thẩm định hồ sơ năng lực và cấp quyền truy cập hệ thống giao dịch.
          </p>
        </div>
          <button className="btn-secondary" style={{ padding: '12px 24px', borderRadius: '16px' }}>
            <Filter size={18} />
            <span>Lọc kết quả</span>
          </button>
      </header>



      {/* Stats Bento Grid */}
      <div className="dashboard-grid">
        <div className="card-premium animate-reveal delay-1">
          <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="avatar-square" style={{ background: '#fff7ed', color: '#ea580c' }}>
              <Clock size={24} />
            </div>
            <div className="status-pill premium" style={{ background: '#fff7ed', color: '#ea580c', border: 'none' }}>Active Requests</div>
          </div>
          <div style={{ marginTop: '24px' }}>
            <div style={{ fontSize: '36px', fontWeight: '900', color: 'var(--color-text-primary)' }}>{pendingUsers.length}</div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--color-text-muted)', marginTop: '4px' }}>Chờ duyệt (Trực tiếp)</div>
          </div>
        </div>

        <div className="card-premium animate-reveal delay-2">
          <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="avatar-square" style={{ background: '#fef2f2', color: '#dc2626' }}>
              <AlertCircle size={24} />
            </div>
            <div className="status-pill premium" style={{ background: '#fef2f2', color: '#dc2626', border: 'none' }}>System Pending</div>
          </div>
          <div style={{ marginTop: '24px' }}>
            <div style={{ fontSize: '36px', fontWeight: '900', color: 'var(--color-text-primary)' }}>{unassignedUsers.length}</div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--color-text-muted)', marginTop: '4px' }}>Chờ duyệt (Hệ thống)</div>
          </div>
        </div>

        <div className="card-premium animate-reveal delay-3">
          <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="avatar-square" style={{ background: '#f0fdf4', color: '#16a34a' }}>
              <UserCheck size={24} />
            </div>
            <div className="status-pill premium" style={{ background: '#f0fdf4', color: '#16a34a', border: 'none' }}>Success Rate</div>
          </div>
          <div style={{ marginTop: '24px' }}>
            <div style={{ fontSize: '36px', fontWeight: '900', color: 'var(--color-text-primary)' }}>94%</div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--color-text-muted)', marginTop: '4px' }}>Tỷ lệ phê duyệt tháng này</div>
          </div>
        </div>
      </div>

      <div className="flex-col" style={{ gap: '48px' }}>
        <section className="animate-reveal delay-4">
          <div className="flex-row" style={{ gap: '12px', alignItems: 'center', marginBottom: '24px' }}>
             <TrendingUp size={20} color="var(--color-primary)" />
             <h2 style={{ fontSize: '20px', fontWeight: '900', color: 'var(--color-text-primary)' }}>Yêu cầu trực tiếp</h2>
          </div>
          <div className="card-premium" style={{ padding: '0', overflow: 'hidden', background: 'white' }}>
            {pendingUsers.length === 0 ? (
              <EmptyState message="Không có yêu cầu nào đang chờ xử lý trực tiếp." />
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Đối tác</th>
                    <th>Vai trò</th>
                    <th>Thông tin liên hệ</th>
                    <th>Ngày đăng ký</th>
                    <th style={{ textAlign: 'right' }}>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingUsers.map((user, idx) => (
                    <UserRow 
                      key={user.id} 
                      user={user} 
                      onApprove={handleApprove} 
                      onReject={handleReject}
                      isProcessing={processingId === user.id}
                      idx={idx}
                    />
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="animate-reveal delay-5">
          <div className="flex-row" style={{ gap: '12px', alignItems: 'center', marginBottom: '24px' }}>
             <Sparkles size={20} color="var(--color-primary)" />
             <h2 style={{ fontSize: '20px', fontWeight: '900', color: 'var(--color-text-primary)' }}>Yêu cầu hệ thống</h2>
          </div>
          <div className="card-premium" style={{ padding: '0', overflow: 'hidden', background: 'white' }}>
            {unassignedUsers.length === 0 ? (
              <EmptyState message="Không có yêu cầu hệ thống nào đang chờ." />
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Đối tác</th>
                    <th>Vai trò</th>
                    <th>Thông tin liên hệ</th>
                    <th>Ngày đăng ký</th>
                    <th style={{ textAlign: 'right' }}>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {unassignedUsers.map((user, idx) => (
                    <UserRow 
                      key={user.id} 
                      user={user} 
                      onApprove={handleApprove} 
                      onReject={handleReject}
                      isProcessing={processingId === user.id}
                      idx={idx}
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

function UserRow({ user, onApprove, onReject, isProcessing, idx }: any) {
  return (
    <tr className="animate-reveal" style={{ animationDelay: `${0.05 * idx}s` }}>
      <td>
        <div className="flex-row" style={{ gap: '16px' }}>
          <div className="avatar-square" style={{ width: '44px', height: '44px', background: 'var(--color-bg-dark)', color: 'white', fontWeight: '900' }}>
            {user.name?.[0] || 'U'}
          </div>
          <div className="flex-col">
            <span style={{ fontWeight: '800', color: 'var(--color-text-primary)', fontSize: '15px' }}>{user.name}</span>
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: '700' }}>ID: {user.id.slice(0,8).toUpperCase()}</span>
          </div>
        </div>
      </td>
      <td>
        <div className="flex">
          <div className={`status-pill ${user.role === 'AGENCY' ? 'premium' : ''}`} style={{ 
            background: user.role === 'AGENCY' ? 'rgba(20, 83, 45, 0.05)' : '#f1f5f9',
            color: user.role === 'AGENCY' ? 'var(--color-primary)' : '#475569',
            border: 'none',
            fontSize: '11px',
            fontWeight: '800'
          }}>
            {user.role === 'AGENCY' ? <Briefcase size={12} style={{ marginRight: '6px' }} /> : <Users size={12} style={{ marginRight: '6px' }} />}
            {user.role}
          </div>
        </div>
      </td>
      <td>
        <div className="flex-col" style={{ gap: '4px' }}>
          <div className="flex-row" style={{ gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: '600' }}>
            <Mail size={14} className="text-muted" /> {user.email}
          </div>
        </div>
      </td>
      <td>
        <div className="flex-row" style={{ gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: '600' }}>
          <Calendar size={14} className="text-muted" /> {new Date(user.createdAt).toLocaleDateString('vi-VN')}
        </div>
      </td>
      <td>
        <div className="flex-row" style={{ gap: '10px', justifyContent: 'flex-end' }}>
          <button 
            onClick={() => onApprove(user.id)} 
            disabled={isProcessing}
            className="btn-action"
            style={{ padding: '8px 16px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '12px' }}
          >
            {isProcessing ? <Loader2 className="animate-spin" size={14} /> : <CheckCircle size={16} />}
            <span style={{ marginLeft: '6px', fontWeight: '800' }}>Duyệt</span>
          </button>
          <button 
            onClick={() => onReject(user.id)} 
            disabled={isProcessing}
            className="btn-action"
            style={{ padding: '8px 16px', background: '#fff1f2', color: 'var(--color-danger)', border: '1px solid #ffe4e6', borderRadius: '12px' }}
          >
            {isProcessing ? <Loader2 className="animate-spin" size={14} /> : <XCircle size={16} />}
            <span style={{ marginLeft: '6px', fontWeight: '800' }}>Từ chối</span>
          </button>
          <button className="btn-action" style={{ padding: '10px', background: '#f8fafc', color: 'var(--color-text-primary)', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
            <MoreVertical size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex-col flex-center" style={{ padding: '80px 40px', textAlign: 'center', background: '#fafafa' }}>
      <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
        <Clock size={32} color="var(--color-text-muted)" />
      </div>
      <p style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-text-muted)' }}>{message}</p>
    </div>
  );
}



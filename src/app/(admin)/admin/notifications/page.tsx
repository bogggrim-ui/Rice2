import { 
  Bell, 
  Package, 
  Users, 
  AlertCircle, 
  Clock,
  ChevronRight,
  ShieldCheck,
  Zap
} from "lucide-react";
import Link from "next/link";

export default function AdminNotificationsPage() {
  const notifications = [
    {
      id: 1,
      title: "Lô hàng Gạo ST25 vừa nhập kho",
      desc: "Kho Tổng AgriSystem đã tiếp nhận 5,000kg gạo từ nhà cung cấp Sóc Trăng.",
      time: "15 phút trước",
      type: "inventory",
      icon: <Package size={18} />,
      color: "#14532d",
      unread: true
    },
    {
      id: 2,
      title: "Yêu cầu nâng cấp Đại lý mới",
      desc: "Đại lý 'Hương Lúa Miền Tây' gửi hồ sơ xác minh năng lực phân phối.",
      time: "2 giờ trước",
      type: "agency",
      icon: <Users size={18} />,
      color: "#0284c7",
      unread: true
    },
    {
      id: 3,
      title: "Cảnh báo tồn kho thấp",
      desc: "Sản phẩm 'Gạo Nàng Sen' tại Kho Thủ Đức chỉ còn dưới 50kg.",
      time: "5 giờ trước",
      type: "alert",
      icon: <AlertCircle size={18} />,
      color: "#e11d48",
      unread: false
    },
    {
      id: 4,
      title: "Cập nhật chính sách chiết khấu",
      desc: "Hệ thống đã áp dụng biểu phí hoa hồng mới cho quý 2/2026.",
      time: "1 ngày trước",
      type: "system",
      icon: <ShieldCheck size={18} />,
      color: "#7c3aed",
      unread: false
    }
  ];

  return (
    <div className="flex-col" style={{ gap: '32px' }}>
      <div className="justify-between items-end">
        <div className="flex-col" style={{ gap: '8px' }}>
           <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>Trung Tâm Thông Báo</h1>
           <p style={{ color: '#64748b', fontWeight: '500' }}>Cập nhật các biến động quan trọng từ hệ thống AgriSystem.</p>
        </div>
        <button style={{ padding: '12px 24px', borderRadius: '12px', background: '#f1f5f9', border: 'none', color: '#475569', fontSize: '13px', fontWeight: '800', cursor: 'pointer' }}>
          ĐÁNH DẤU ĐÃ ĐỌC TẤT CẢ
        </button>
      </div>

      <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="flex-col" style={{ gap: '0' }}>
          {notifications.map((n) => (
            <div key={n.id} style={{ 
              padding: '24px 32px', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: '24px', 
              background: n.unread ? '#f8fafc' : 'white', transition: 'all 0.2s', cursor: 'pointer',
              position: 'relative'
            }} className="notif-item">
              {n.unread && (
                <div style={{ position: 'absolute', left: '0', top: '0', bottom: '0', width: '4px', background: n.color }} />
              )}
              <div style={{ 
                width: '48px', height: '48px', borderRadius: '14px', background: `${n.color}10`, color: n.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                {n.icon}
              </div>
              <div className="flex-col" style={{ gap: '4px', flex: 1 }}>
                <div className="justify-between">
                  <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a' }}>{n.title}</h3>
                  <div className="flex-row" style={{ gap: '6px', color: '#94a3b8' }}>
                    <Clock size={12} />
                    <span style={{ fontSize: '12px', fontWeight: '600' }}>{n.time}</span>
                  </div>
                </div>
                <p style={{ fontSize: '14px', color: '#64748b', fontWeight: '500', lineHeight: '1.5' }}>{n.desc}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', color: '#cbd5e1' }}>
                <ChevronRight size={20} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Action Suggestion */}
      <div className="card-premium" style={{ background: '#f5f3ff', border: '1px dashed #ddd6fe', display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7c3aed', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
          <Zap size={24} />
        </div>
        <div>
          <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#5b21b6' }}>Gợi ý hành động thông minh</h4>
          <p style={{ fontSize: '13px', color: '#7c3aed', fontWeight: '500', marginTop: '2px' }}>Bạn có 3 đại lý đang chờ duyệt. Xử lý ngay để mở rộng mạng lưới phân phối.</p>
        </div>
        <Link href="/admin/dashboard" style={{ marginLeft: 'auto', padding: '10px 20px', borderRadius: '10px', background: '#7c3aed', color: 'white', fontSize: '12px', fontWeight: '800', textDecoration: 'none' }}>
          ĐI TỚI DASHBOARD
        </Link>
      </div>

    </div>
  );
}


export const runtime = 'edge';

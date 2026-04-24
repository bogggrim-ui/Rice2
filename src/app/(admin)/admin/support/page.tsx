import { 
  HelpCircle, 
  MessageSquare, 
  FileText, 
  Mail, 
  Phone,
  Search,
  ExternalLink,
  ChevronRight,
  LifeBuoy
} from "lucide-react";

export default function AdminSupportPage() {
  return (
    <div className="flex-col" style={{ gap: '32px' }}>
      <div className="flex-col" style={{ gap: '8px' }}>
         <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>Trung Tâm Hỗ Trợ</h1>
         <p style={{ color: '#64748b', fontWeight: '500' }}>Chúng tôi luôn sẵn sàng hỗ trợ bạn vận hành hệ thống hiệu quả nhất.</p>
      </div>

      {/* Search Help */}
      <div className="card-premium" style={{ background: '#14532d', padding: '48px', textAlign: 'center', color: 'white' }}>
         <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '16px' }}>Bạn cần trợ giúp gì?</h2>
         <div style={{ position: 'relative', maxWidth: '600px', margin: '0 auto' }}>
            <Search size={20} style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input 
              placeholder="Tìm kiếm hướng dẫn sử dụng, giải quyết lỗi..." 
              style={{ width: '100%', padding: '18px 18px 18px 56px', borderRadius: '16px', border: 'none', background: 'white', color: '#0f172a', fontSize: '15px', fontWeight: '500', outline: 'none' }}
            />
         </div>
      </div>

      <div className="dashboard-grid">
         {/* Support Categories */}
         <div className="col-8">
            <div className="flex-col" style={{ gap: '24px' }}>
               <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FileText size={20} className="text-accent" /> Chủ Đề Phổ Biến
               </h3>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <HelpCard 
                    title="Quản lý Kho Hàng" 
                    desc="Hướng dẫn nhập kho, kiểm kho và điều phối lô hàng theo phương thức FEFO." 
                  />
                  <HelpCard 
                    title="Hệ thống Đại lý" 
                    desc="Cách thiết lập hoa hồng, phân cấp đại lý và duyệt hồ sơ đối tác." 
                  />
                  <HelpCard 
                    title="Đối soát Tài chính" 
                    desc="Quy trình thanh toán, tính toán thuế và xuất báo cáo doanh thu." 
                  />
                  <HelpCard 
                    title="Bảo mật Hệ thống" 
                    desc="Quản lý quyền truy cập, nhật ký hoạt động và bảo mật 2 lớp." 
                  />
               </div>
            </div>
         </div>

         {/* Contact Sidebar */}
         <div className="col-4">
            <div className="flex-col" style={{ gap: '24px' }}>
               <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <LifeBuoy size={20} className="text-accent" /> Liên Hệ Trực Tiếp
               </h3>
               <div className="card-premium">
                  <div className="flex-col" style={{ gap: '20px' }}>
                     <ContactItem 
                       icon={<MessageSquare size={18} />} 
                       label="Chat trực tuyến" 
                       value="Hỗ trợ 24/7" 
                       active
                     />
                     <ContactItem 
                       icon={<Mail size={18} />} 
                       label="Gửi Email" 
                       value="support@agri-system.vn" 
                     />
                     <ContactItem 
                       icon={<Phone size={18} />} 
                       label="Tổng đài" 
                       value="1900 88xx" 
                     />
                  </div>
                  <button className="btn-primary" style={{ width: '100%', marginTop: '32px' }}>
                     GỬI YÊU CẦU HỖ TRỢ
                  </button>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}

function HelpCard({ title, desc }: any) {
  return (
    <div className="card-premium help-card" style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
       <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {title} <ExternalLink size={14} style={{ color: '#cbd5e1' }} />
       </h4>
       <p style={{ fontSize: '13px', color: '#64748b', fontWeight: '500', lineHeight: '1.6' }}>{desc}</p>
    </div>
  );
}

function ContactItem({ icon, label, value, active }: any) {
  return (
    <div className="justify-between">
       <div className="flex-row">
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: active ? '#f0fdf4' : '#f8fafc', color: active ? '#14532d' : '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
             {icon}
          </div>
          <div className="flex-col" style={{ gap: '2px' }}>
             <span style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>{label}</span>
             <span style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>{value}</span>
          </div>
       </div>
       <ChevronRight size={16} color="#cbd5e1" />
    </div>
  );
}


export const runtime = 'edge';

"use client";

import { useState } from "react";
import { 
  UserPlus, 
  Mail, 
  Phone, 
  Calendar, 
  ShieldCheck,
  Search,
  User,
  Users,
  MoreHorizontal
} from "lucide-react";
import CreatePartnerModal from "@/components/agency/CreatePartnerModal";
import { useRouter } from "next/navigation";

interface PartnerListClientProps {
  initialPartners: any[];
}

export default function PartnerListClient({ initialPartners }: PartnerListClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  const filteredPartners = initialPartners.filter(p => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phone?.includes(searchTerm)
  );

  return (
    <>
      <div className="table-actions" style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', marginBottom: '24px' }}>
        <div className="search-container" style={{ flex: 1, position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
          <input 
            type="text" 
            placeholder="Tìm kiếm tên, email hoặc số điện thoại CTV..." 
            className="search-input"
            style={{ paddingLeft: '48px', width: '100%' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <button className="add-btn-gold" onClick={() => setIsModalOpen(true)}>
          <UserPlus size={18} />
          <span>Thêm CTV mới</span>
        </button>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3 style={{ fontSize: '18px', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Users size={20} color="#fbbf24" /> 
            Danh sách mạng lưới ({initialPartners.length})
          </h3>
        </div>
        
        <div className="table-row head">
          <div>Thông tin CTV</div>
          <div>Liên hệ</div>
          <div>Ngày gia nhập</div>
          <div style={{ textAlign: 'center' }}>Trạng thái</div>
          <div style={{ textAlign: 'right' }}>Thao tác</div>
        </div>

        {filteredPartners.map(partner => (
          <div key={partner.id} className="table-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(251, 191, 36, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(251, 191, 36, 0.2)' }}>
                <User size={20} color="#fbbf24" />
              </div>
              <div>
                <div className="product-name">{partner.name}</div>
                <div className="product-sku">ID: {partner.id.substring(0, 8).toUpperCase()}</div>
              </div>
            </div>
            
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>
                <Mail size={12} color="#fbbf24" /> {partner.email}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>
                <Phone size={12} color="#fbbf24" /> {partner.phone || 'N/A'}
              </div>
            </div>

            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={14} /> {new Date(partner.createdAt).toLocaleDateString('vi-VN')}
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <span className={`status-badge ${partner.status.toLowerCase()}`}>
                {partner.status === 'APPROVED' ? 'ĐANG HOẠT ĐỘNG' : partner.status}
              </span>
            </div>

            <div style={{ textAlign: 'right' }}>
              <button className="icon-btn">
                <MoreHorizontal size={18} />
              </button>
            </div>
          </div>
        ))}

        {filteredPartners.length === 0 && (
          <div style={{ padding: '80px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontStyle: 'italic' }}>
            {searchTerm ? "Không tìm thấy CTV nào phù hợp." : "Bạn chưa có cộng tác viên nào trong mạng lưới."}
          </div>
        )}
      </div>

      <CreatePartnerModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          router.refresh();
        }}
      />

      <style jsx>{`
        .table-actions {
          margin-bottom: 24px;
        }
        .add-btn-gold {
          background: linear-gradient(135deg, #fbbf24 0%, #d97706 100%);
          color: #020617;
          border: none;
          padding: 12px 24px;
          border-radius: 12px;
          font-weight: 800;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 15px rgba(251, 191, 36, 0.3);
        }
        .add-btn-gold:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(251, 191, 36, 0.4);
        }
        .status-badge {
          font-size: 10px;
          font-weight: 900;
          padding: 6px 12px;
          border-radius: 100px;
          background-color: rgba(16, 185, 129, 0.1);
          color: #10b981;
          border: 1px solid rgba(16, 185, 129, 0.2);
        }
        .icon-btn {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          color: white;
          padding: 8px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .icon-btn:hover {
          background: rgba(255,255,255,0.1);
          border-color: #fbbf24;
          color: #fbbf24;
        }
      `}</style>
    </>
  );
}

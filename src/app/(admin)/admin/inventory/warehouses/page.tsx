import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { 
  Warehouse, 
  MapPin, 
  Package, 
  Navigation, 
  Plus, 
  Edit3, 
  Box, 
  ChevronRight,
  ShieldCheck,
  Activity
} from "lucide-react";
import Link from "next/link";

export default async function AdminWarehousesPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const warehouses = await prisma.warehouse.findMany({
    include: {
      batches: {
        where: { status: "AVAILABLE" }
      }
    }
  });

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="justify-between">
        <div className="flex-col" style={{ gap: '8px' }}>
          <div className="flex-row">
            <span style={{ 
              background: '#f0fdf4', color: '#14532d', fontSize: '10px', fontWeight: '800', 
              padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' 
            }}>Logistics & Lưu Kho</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>
            Hệ Thống <span style={{ color: '#14532d' }}>Kho Hàng Tổng</span>
          </h1>
          <p style={{ color: '#64748b', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Navigation size={16} className="text-accent" /> Quản lý các điểm lưu kho chiến lược và tối ưu hóa tọa độ vận chuyển.
          </p>
        </div>

        <Link
          href="/admin/inventory/warehouses/new"
          className="btn-primary"
          style={{ padding: "14px 28px", display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}
        >
           <Plus size={20} />
           Thiết Lập Kho Mới
        </Link>
      </div>

      {/* Stats Summary */}
      <div className="dashboard-grid">
         <div className="col-4">
            <div className="card-premium" style={{ padding: '24px' }}>
               <div className="justify-between">
                  <div className="flex-col">
                     <span style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Tổng sản lượng kho</span>
                     <p style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a', marginTop: '4px' }}>
                        {warehouses.reduce((acc, w) => acc + w.batches.reduce((sum, b) => sum + b.quantity, 0), 0).toLocaleString()} <span style={{ fontSize: '14px', color: '#94a3b8' }}>kg</span>
                     </p>
                  </div>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14532d' }}>
                     <Box size={24} />
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Warehouse Grid */}
      <div className="dashboard-grid">
        {warehouses.map(w => {
          const totalStock = w.batches.reduce((sum, b) => sum + b.quantity, 0);
          return (
            <div key={w.id} className="col-4">
              <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '32px' }}>
                  <div className="justify-between" style={{ marginBottom: '20px' }}>
                    <div className="flex-col">
                       <div className="flex-row" style={{ gap: '8px', marginBottom: '4px' }}>
                          <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#0f172a' }}>{w.name}</h3>
                          {w.isCore && (
                             <span style={{ 
                               fontSize: '9px', fontWeight: '800', background: '#14532d', color: 'white', 
                               padding: '2px 8px', borderRadius: '4px', textTransform: 'uppercase' 
                             }}>Trung Tâm</span>
                          )}
                       </div>
                       <div className="flex-row" style={{ gap: '6px' }}>
                          <MapPin size={12} className="text-slate-300" />
                          <span style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8' }}>{w.latitude?.toFixed(4) || "0.0000"}, {w.longitude?.toFixed(4) || "0.0000"}</span>
                       </div>
                    </div>
                    <Warehouse size={32} className="text-slate-100" />
                  </div>

                  <p style={{ fontSize: '13px', color: '#64748b', fontWeight: '500', marginBottom: '24px', minHeight: '40px', lineHeight: '1.5' }}>
                    {w.address}
                  </p>

                  <div style={{ background: '#f8fafc', borderRadius: '16px', padding: '20px', border: '1px solid #f1f5f9' }}>
                    <div className="justify-between" style={{ marginBottom: '8px' }}>
                       <span style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Trạng thái lưu kho</span>
                       <span style={{ fontSize: '13px', fontWeight: '900', color: '#14532d' }}>{totalStock.toLocaleString()} kg</span>
                    </div>
                    <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                       <div style={{ width: '65%', height: '100%', background: '#14532d', borderRadius: '10px' }} />
                    </div>
                  </div>
                </div>

                <div style={{ padding: '20px 32px', background: '#f8fafc', borderTop: '1px solid #f1f5f9', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <button className="btn-outline" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '11px', fontWeight: '800' }}>
                    <Edit3 size={14} />
                    SỬA TỌA ĐỘ
                  </button>
                  <button className="btn-primary" style={{ padding: '10px', fontSize: '11px', fontWeight: '800' }}>
                    <ChevronRight size={14} />
                    CHI TIẾT LÔ
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Logistics Alert */}
      <div className="card-premium" style={{ background: '#f0f9ff', borderLeft: '4px solid #0284c7', display: 'flex', alignItems: 'flex-start', gap: '24px' }}>
         <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0284c7', flexShrink: 0 }}>
            <Activity size={28} />
         </div>
         <div className="flex-col" style={{ gap: '8px' }}>
            <h4 style={{ fontSize: '18px', fontWeight: '900', color: '#0369a1', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Giao Thức Vận Chuyển Thông Minh</h4>
            <p style={{ fontSize: '14px', color: '#0c4a6e', fontWeight: '500', lineHeight: '1.6' }}>
              Hệ thống đang sử dụng tọa độ GPS để tính toán lộ trình tối ưu cho các đại lý. 
              Mỗi lô hàng nhập kho đều được gắn mã QR định danh để truy xuất nguồn gốc (Traceability). 
              Hãy đảm bảo <strong style={{ color: '#0369a1', fontWeight: '900' }}>tọa độ Longitude/Latitude</strong> được cập nhật chính xác để thuật toán điều phối hoạt động hiệu quả nhất.
            </p>
         </div>
      </div>
    </div>
  );
}



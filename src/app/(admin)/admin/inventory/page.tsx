import { InventoryService } from "@/application/use-cases/InventoryService";
import { 
  AlertTriangle, 
  Plus, 
  Download, 
  TrendingDown,
  Layers,
  Package
} from "lucide-react";
import Link from "next/link";
import { InventoryTable } from "@/components/admin/InventoryTable";

const inventoryService = new InventoryService();

export default async function AdminInventoryPage(props: { searchParams: Promise<{ agencyId?: string }> }) {
  const searchParams = await props.searchParams;
  const agencyId = searchParams.agencyId;
  const products = await inventoryService.getInventoryOverview({ agencyId });
  
  // Calculate aggregate stats
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const lowStockCount = products.filter(p => p.stock > 0 && p.stock < 50).length;
  const outOfStockCount = products.filter(p => p.stock === 0).length;

  return (
    <div className="flex-col" style={{ gap: '32px' }}>
      
      {/* Header Section */}
      <div className="justify-between items-end">
        <div className="flex-col" style={{ gap: '8px' }}>
           <div className="flex-row" style={{ gap: '8px', alignItems: 'center' }}>
              <Link href="/admin/dashboard" style={{ fontSize: '12px', fontWeight: '800', color: '#94a3b8', textDecoration: 'none' }}>ADMIN</Link>
              <span style={{ fontSize: '10px', color: '#cbd5e1' }}>/</span>
              <span style={{ fontSize: '12px', fontWeight: '800', color: '#14532d' }}>SỔ CÁI KHO HÀNG</span>
           </div>
           <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1.5px', fontFamily: "'Manrope', sans-serif" }}>Quản trị Kho Hàng</h1>
           <p style={{ color: '#64748b', fontWeight: '500' }}>Điều phối nguồn cung và theo dõi biến động tồn kho hệ thống.</p>
           {agencyId && (
             <div className="flex-row" style={{ gap: '12px', marginTop: '16px', alignItems: 'center' }}>
                <div style={{ background: '#f0fdf4', color: '#14532d', padding: '6px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: '800', border: '1px solid #dcfce7' }}>
                  ĐANG LỌC THEO ĐẠI LÝ: {agencyId.slice(0,8)}
                </div>
                <Link href="/admin/inventory" style={{ fontSize: '11px', fontWeight: '800', color: '#64748b', textDecoration: 'underline' }}>
                  Xóa bộ lọc
                </Link>
             </div>
           )}
        </div>

        <div className="flex-row" style={{ gap: '12px' }}>
          <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px', borderRadius: '12px', background: '#f1f5f9', border: '1px solid #e2e8f0', color: '#475569', fontSize: '13px', fontWeight: '800', cursor: 'pointer' }}>
            <Download size={16} /> XUẤT BÁO CÁO
          </button>
          <button style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '12px', background: '#14532d', color: 'white', border: 'none', fontSize: '13px', fontWeight: '800', cursor: 'pointer', boxShadow: '0 10px 15px -3px rgba(20, 83, 45, 0.2)' }}>
            <Plus size={16} /> NHẬP KHO MỚI
          </button>
        </div>
      </div>

      {/* Aggregate Stats - Using inline grid for Server Component stability */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '24px' 
      }}>
        <InventoryStat 
          label="TỔNG MÃ HÀNG" 
          value={products.length} 
          icon={<Layers size={20} />} 
          color="#1e293b" 
          bg="#f1f5f9"
        />
        <InventoryStat 
          label="TỔNG TỒN KHO" 
          value={totalStock.toLocaleString() + " kg"} 
          icon={<Package size={20} />} 
          color="#14532d" 
          bg="#f0fdf4"
        />
        <InventoryStat 
          label="SẮP HẾT HÀNG" 
          value={lowStockCount} 
          icon={<TrendingDown size={20} />} 
          color="#d97706" 
          bg="#fffbeb"
          alert
        />
        <InventoryStat 
          label="HẾT HÀNG" 
          value={outOfStockCount} 
          icon={<AlertTriangle size={20} />} 
          color="#e11d48" 
          bg="#fff1f2"
          alert={outOfStockCount > 0}
        />
      </div>

      {/* Main Ledger Table (Client Component handles interaction & styles) */}
      <InventoryTable products={products} />
    </div>
  );
}

function InventoryStat({ label, value, icon, color, bg, alert }: any) {
  return (
    <div className="card-premium" style={{ padding: '24px', borderLeft: alert ? `4px solid ${color}` : 'none' }}>
       <div className="justify-between" style={{ marginBottom: '16px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: bg, color: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
             {icon}
          </div>
          <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
       </div>
       <span style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a', fontFamily: "'Manrope', sans-serif" }}>{value}</span>
    </div>
  );
}



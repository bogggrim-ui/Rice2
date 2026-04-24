import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import POSClient from "./pos-client";
import { Monitor, Zap, ShieldCheck, User, Activity } from "lucide-react";

export default async function AdminPOSPage() {
  const session = await auth();
  if (!session) redirect("/login");

  // Fetch available products
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      batches: {
        where: { quantity: { gt: 0 } }
      }
    }
  });

  // Calculate stock summaries
  const productsWithStock = products.map(p => ({
    ...p,
    totalStock: p.batches.reduce((sum, b) => sum + b.quantity, 0)
  }));

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="justify-between">
        <div className="flex-col" style={{ gap: '8px' }}>
          <div className="flex-row">
            <span style={{ 
              background: '#f0fdf4', color: '#14532d', fontSize: '10px', fontWeight: '800', 
              padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' 
            }}>Terminal Bán Hàng</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>
            Hệ Thống <span style={{ color: '#14532d' }}>Giao Dịch POS</span>
          </h1>
          <p style={{ color: '#64748b', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Monitor size={16} className="text-accent" /> Giao diện bán hàng trực tiếp dành cho Đại lý và Khách lẻ tại quầy.
          </p>
        </div>

        <div className="card-premium" style={{ padding: '16px 24px', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
           <div className="flex-col" style={{ alignItems: 'flex-end' }}>
              <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Nhân viên vận hành</span>
              <p style={{ fontSize: '15px', fontWeight: '900', color: '#0f172a' }}>{session.user?.name}</p>
           </div>
           <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#14532d', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900' }}>
              {session.user?.name?.charAt(0)}
           </div>
        </div>
      </div>

      <POSClient initialProducts={JSON.parse(JSON.stringify(productsWithStock))} />

      {/* POS Security Advisory */}
      <div className="card-premium" style={{ background: '#f8fafc', borderStyle: 'dashed', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
         <p style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={16} /> Phiên giao dịch được mã hóa và đồng bộ hóa tồn kho theo thời gian thực (Real-time Inventory Sync).
         </p>
      </div>
    </div>
  );
}

export const runtime = 'edge';

import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import POSClient from "./pos-client";
import { Monitor, Zap, ShieldCheck, User, Activity, Sparkles, ShoppingBag } from "lucide-react";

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
    <div className="flex-col" style={{ gap: '48px' }}>
      {/* Header Section */}
      <div className="flex-row animate-reveal" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div className="flex-col" style={{ gap: '12px' }}>
          <div className="status-pill premium">
            <Sparkles size={12} style={{ marginRight: '6px' }} />
            Point of Sale Terminal
          </div>
          <h1 style={{ fontSize: '40px', fontWeight: '900', color: 'var(--color-text-primary)', letterSpacing: '-0.03em', lineHeight: '1' }}>
            Hệ Thống <span style={{ color: 'var(--color-primary)' }}>Giao Dịch POS</span>
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontWeight: '600', marginTop: '12px', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Monitor size={18} className="text-accent" /> Giao diện bán hàng trực tiếp hiệu năng cao cho AgriSystem.
          </p>
        </div>

        <div className="card-premium animate-reveal delay-1" style={{ padding: '12px 24px', background: 'white', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '16px', borderRadius: '24px' }}>
           <div className="flex-col" style={{ alignItems: 'flex-end' }}>
              <span style={{ fontSize: '10px', fontWeight: '800', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Nhân viên vận hành</span>
              <p style={{ fontSize: '16px', fontWeight: '900', color: 'var(--color-text-primary)' }}>{session.user?.name}</p>
           </div>
           <div className="avatar-square" style={{ width: '48px', height: '48px', borderRadius: '16px', background: 'var(--color-bg-dark)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '18px' }}>
              {session.user?.name?.charAt(0)}
           </div>
        </div>
      </div>

      <div className="animate-reveal delay-2">
        <POSClient initialProducts={JSON.parse(JSON.stringify(productsWithStock))} />
      </div>

      {/* POS Security Advisory */}
      <div className="card-premium animate-reveal delay-3" style={{ background: '#f8fafc', borderStyle: 'dashed', borderColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
         <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={20} className="text-primary" /> Phiên giao dịch được mã hóa đầu cuối và đồng bộ hóa tồn kho thời gian thực.
         </p>
      </div>
    </div>
  );
}



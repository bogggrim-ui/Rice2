import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import POSClient from "./pos-client";
import { Monitor, Zap, ShieldCheck } from "lucide-react";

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
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Terminal Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="bg-accent/10 text-accent text-[10px] font-black px-3 py-1 rounded-full border border-accent/20 uppercase tracking-[0.2em] flex items-center gap-1.5">
              <Zap size={10} className="fill-accent" /> Live Terminal
            </span>
            <span className="bg-white/5 text-muted text-[10px] font-black px-3 py-1 rounded-full border border-white/10 uppercase tracking-[0.2em] flex items-center gap-1.5">
              <ShieldCheck size={10} /> Secured
            </span>
          </div>
          <div className="space-y-1">
             <h1 className="text-4xl md:text-5xl font-display font-black text-white tracking-tighter">
               Bán hàng <span className="text-accent text-glow-gold">Tức thì</span>
             </h1>
             <p className="text-muted font-medium flex items-center gap-2">
               <Monitor className="w-4 h-4 text-accent" /> Hệ thống POS thế hệ mới dành cho Đại lý và Khách lẻ.
             </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl">
           <div className="text-right">
              <p className="text-[10px] font-black text-muted uppercase tracking-widest">Active Operator</p>
              <p className="text-sm font-bold text-white">{session.user?.name}</p>
           </div>
           <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-accent font-black">
              {session.user?.name?.charAt(0)}
           </div>
        </div>
      </div>

      <POSClient initialProducts={JSON.parse(JSON.stringify(productsWithStock))} />
    </div>
  );
}

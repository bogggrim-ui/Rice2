import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { 
  TrendingUp, 
  Users, 
  FileText, 
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Activity,
  Layers
} from "lucide-react";
import "../../../admin.css";

export default async function AdminCommissionsPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const commissions = await prisma.commission.findMany({
    include: {
      user: true,
      order: { include: { user: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  const totalCommissions = commissions.reduce((sum, c) => sum + Number(c.amount), 0);
  const pendingCount = commissions.filter(c => c.status === "PENDING").length;

  return (
    <div className="space-y-10 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Header with Glass Stats */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-10">
        <div className="space-y-2">
           <div className="flex items-center gap-2 text-muted mb-2">
              <Activity size={14} className="text-secondary" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">Financial Ledger</span>
           </div>
           <h1 className="text-5xl font-display font-black text-white tracking-tighter">Profit Streams</h1>
           <p className="text-muted font-medium text-sm">Managing automated multi-tier commission protocols across the network.</p>
        </div>

        <div className="flex items-center gap-4">
           <div className="glass-card px-8 py-6 flex flex-col items-end gap-1 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 group-hover:scale-[2] transition-transform duration-700">
                 <TrendingUp size={64} className="text-white" />
              </div>
              <span className="text-[10px] font-black text-muted uppercase tracking-widest relative z-10 text-right">Total Payouts</span>
              <p className="text-3xl font-display font-black text-info tracking-tight relative z-10">
                {totalCommissions.toLocaleString()}
                <span className="text-xs ml-1 text-muted">₫</span>
              </p>
           </div>
           <div className="glass-card px-8 py-6 flex flex-col items-end gap-1 border-t-2 border-t-secondary border-b-0 border-x-0">
              <span className="text-[10px] font-black text-muted uppercase tracking-widest text-right">Pending Approvals</span>
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                 <p className="text-3xl font-display font-black text-white tracking-tight">{pendingCount}</p>
              </div>
           </div>
        </div>
      </div>

      {/* Main Table Segment */}
      <div className="glass-card overflow-hidden">
        <div className="p-8 border-b border-white/5 bg-white/[0.01] flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-secondary shadow-inner">
                 <Layers size={24} />
              </div>
              <div>
                 <h3 className="font-display font-black text-white uppercase tracking-wider text-sm">Revenue Flow Ledger</h3>
                 <p className="text-[10px] font-bold text-muted uppercase tracking-[0.2em]">Real-time commission distribution tracking</p>
              </div>
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-full border-collapse">
            <thead>
              <tr className="bg-white/[0.02]">
                <th className="px-8 py-5 text-left text-[10px] font-black text-muted uppercase tracking-[0.25em]">Timestamp</th>
                <th className="px-8 py-5 text-left text-[10px] font-black text-muted uppercase tracking-[0.25em]">Beneficiary</th>
                <th className="px-8 py-5 text-center text-[10px] font-black text-muted uppercase tracking-[0.25em]">Tier</th>
                <th className="px-8 py-5 text-left text-[10px] font-black text-muted uppercase tracking-[0.25em]">Source Origin</th>
                <th className="px-8 py-5 text-right text-[10px] font-black text-muted uppercase tracking-[0.25em]">Value</th>
                <th className="px-8 py-5 text-center text-[10px] font-black text-muted uppercase tracking-[0.25em]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {commissions.map(c => (
                <tr key={c.id} className="hover:bg-white/[0.03] transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                       <span className="text-xs font-black text-white/80">{c.createdAt.toLocaleDateString("vi-VN")}</span>
                       <span className="text-[9px] font-mono text-muted uppercase">{c.createdAt.toLocaleTimeString("vi-VN", { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 group-hover:text-info transition-colors relative overflow-hidden">
                         <span className="text-[10px] font-black uppercase z-10">{c.user.name.slice(0, 2)}</span>
                         <div className="absolute inset-0 bg-info/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-white group-hover:text-info transition-colors text-sm">{c.user.name}</span>
                        <small className="text-[10px] font-medium text-muted">{c.user.email}</small>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className="bg-secondary/10 text-secondary border border-secondary/20 px-3 py-1 rounded-xl text-[10px] font-black uppercase shadow-lg shadow-secondary/5">
                      F{c.level} Tier
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 group/link cursor-pointer">
                         <span className="text-xs font-mono font-black text-accent group-hover/link:underline">#{c.order.orderNumber}</span>
                         <ArrowUpRight size={12} className="text-muted opacity-0 group-hover/link:opacity-100 transition-all" />
                      </div>
                      <small className="text-[10px] font-bold text-muted uppercase tracking-tighter">Origin: {c.order.user.name}</small>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                     <p className="font-display font-black text-success text-lg tracking-tight">
                        +{Number(c.amount).toLocaleString()}
                        <span className="text-[10px] ml-0.5 opacity-60">₫</span>
                     </p>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex justify-center">
                       <span className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                         c.status === 'PENDING' 
                           ? 'bg-secondary/10 text-secondary border-secondary/20' 
                           : 'bg-success/10 text-success border-success/20'
                       }`}>
                         {c.status === 'PENDING' ? (
                           <>
                             <Clock size={12} />
                             Chờ Duyệt
                           </>
                         ) : (
                           <>
                             <CheckCircle2 size={12} />
                             Đã Cộng Ví
                           </>
                         )}
                       </span>
                    </div>
                  </td>
                </tr>
              ))}
              
              {commissions.length === 0 && (
                <tr>
                   <td colSpan={6} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-4 opacity-20">
                         <Layers size={64} className="text-white" />
                         <p className="text-xs font-black uppercase tracking-[0.5em]">No flow detected</p>
                      </div>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

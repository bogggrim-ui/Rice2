import { CreditService } from "@/application/use-cases/CreditService";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { 
  Building2, 
  ShieldCheck, 
  TrendingUp, 
  AlertCircle,
  ArrowUpRight,
  Database,
  Lock,
  Wallet,
  Activity,
  UserCheck
} from "lucide-react";
import "../../../admin.css";

const creditService = new CreditService();

export default async function AdminAgenciesPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const agencies = await creditService.getAgenciesDebtOverview();

  return (
    <div className="space-y-12 animate-in fade-in-0 slide-in-from-bottom-8 duration-1000 pb-20">
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-10">
        <div className="space-y-2">
           <div className="flex items-center gap-2 text-muted mb-2">
              <Building2 size={14} className="text-accent" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">Network Architecture</span>
           </div>
           <h1 className="text-5xl font-display font-black text-white tracking-tighter">Agency Command</h1>
           <p className="text-muted font-medium text-sm flex items-center gap-2">
             <Activity className="w-4 h-4 text-accent" /> Monitoring credit thresholds and operational integrity of network nodes.
           </p>
        </div>

        <div className="flex items-center gap-4">
           <div className="glass-card px-8 py-6 flex flex-col items-end gap-1 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 group-hover:scale-[2] transition-transform duration-700">
                 <Wallet size={64} className="text-white" />
              </div>
              <span className="text-[10px] font-black text-muted uppercase tracking-widest relative z-10 text-right">Active Nodes</span>
              <p className="text-3xl font-display font-black text-info tracking-tight relative z-10">{agencies.length}</p>
           </div>
        </div>
      </div>

      {/* Agencies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {agencies.length === 0 ? (
          <div className="md:col-span-2 xl:col-span-3 glass-card p-32 flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden backdrop-blur-3xl group">
             <div className="absolute inset-0 bg-gradient-to-tr from-accent/5 via-transparent to-transparent" />
             <div className="w-24 h-24 rounded-[2rem] bg-white/5 border-2 border-dashed border-white/10 flex items-center justify-center text-white/10 mb-4 group-hover:border-accent/40 group-hover:text-accent/40 transition-all duration-700">
                <Building2 size={48} />
             </div>
             <div className="space-y-2 relative z-10">
                <h3 className="text-2xl font-display font-black text-white uppercase tracking-tighter">No Active Nodes</h3>
                <p className="text-muted max-w-sm mx-auto text-sm font-medium italic">The network registry currently contains no high-tier agency installations.</p>
             </div>
          </div>
        ) : (
          agencies.map(agency => {
            const usagePercent = Math.min((Number(agency.currentDebt) / Math.max(Number(agency.creditLimit), 1)) * 100, 100);
            const isCritical = Number(agency.currentDebt) > Number(agency.creditLimit) * 0.9;
            
            return (
              <div key={agency.id} className="glass-card group overflow-hidden border-0 relative flex flex-col hover:shadow-[0_0_80px_-20px_rgba(34,197,94,0.15)] transition-all active:scale-[0.99] hover:-translate-y-1">
                {/* Visual Header Accent */}
                <div className={`absolute top-0 left-0 right-0 h-1 transition-colors duration-500 ${isCritical ? 'bg-error shadow-[0_0_15px_#FF4D4D]' : 'bg-accent shadow-[0_0_15px_#FFD700]'}`} />
                
                {/* Card Content */}
                <div className="p-8 space-y-8 flex-1">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                       <h3 className="text-2xl font-display font-black text-white tracking-tighter leading-none group-hover:text-accent transition-colors">{agency.name}</h3>
                       <div className="flex items-center gap-2">
                          <UserCheck size={10} className="text-muted" />
                          <span className="text-[9px] font-black text-muted uppercase tracking-widest">Protocol ID: {agency.id.slice(0, 8)}</span>
                       </div>
                    </div>
                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border-2 ${
                      agency.kycStatus === 'VERIFIED' 
                        ? 'bg-success/20 text-success border-success/30 shadow-lg shadow-success/10' 
                        : 'bg-secondary/20 text-secondary border-secondary/30 shadow-lg shadow-secondary/10'
                    }`}>
                      {agency.kycStatus}
                    </span>
                  </div>

                  {/* Credit Debt Meter - Tactical View */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                       <div className="space-y-1">
                          <label className="text-[9px] font-black text-muted uppercase tracking-[0.25em]">Exposure Level</label>
                          <p className={`text-2xl font-display font-black tracking-tight ${isCritical ? 'text-error animate-pulse' : 'text-white'}`}>
                             {Number(agency.currentDebt).toLocaleString()}
                             <span className="text-xs ml-1 opacity-40">₫</span>
                          </p>
                       </div>
                       <div className="text-right space-y-1">
                          <label className="text-[9px] font-black text-muted uppercase tracking-[0.25em]">Utilization</label>
                          <p className="text-xs font-black text-white/60">{usagePercent.toFixed(1)}%</p>
                       </div>
                    </div>

                    <div className="h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5 relative shadow-inner">
                       <div 
                         className={`h-full rounded-full transition-all duration-1000 ease-out relative ${
                           isCritical ? 'bg-gradient-to-r from-error to-error/60' : 'bg-gradient-to-r from-accent to-accent/60'
                         }`} 
                         style={{ width: `${usagePercent}%` }} 
                       >
                         <div className="absolute top-0 right-0 bottom-0 w-2 bg-white/20 animate-pulse" />
                       </div>
                    </div>

                    <div className="flex justify-between items-center bg-white/[0.02] p-4 rounded-2xl border border-white/5 shadow-lg group-hover:bg-white/[0.04] transition-colors">
                       <div className="flex items-center gap-2">
                          <Lock size={12} className="text-muted" />
                          <span className="text-[10px] font-black text-muted uppercase tracking-widest leading-none">Credit Pool</span>
                       </div>
                       <span className="text-sm font-black text-white/90">{Number(agency.creditLimit).toLocaleString()}₫</span>
                    </div>
                  </div>
                </div>

                {/* Tactical Footer Actions */}
                <div className="p-6 bg-white/[0.02] border-t border-white/5 grid grid-cols-2 gap-4">
                  <button className="flex items-center justify-center gap-2 py-4 bg-bg-primary border border-white/10 rounded-2xl text-[9px] font-black uppercase tracking-widest text-muted hover:text-white hover:border-white/30 hover:bg-white/5 transition-all">
                    <TrendingUp size={14} />
                    Adjust Limits
                  </button>
                  <button className="flex items-center justify-center gap-2 py-4 bg-accent/10 border border-accent/20 rounded-2xl text-[9px] font-black uppercase tracking-widest text-accent hover:bg-accent hover:text-bg-primary transition-all shadow-lg shadow-accent/5">
                    <Database size={14} />
                    Inventory Hub
                    <ArrowUpRight size={12} className="opacity-40" />
                  </button>
                </div>

                {/* Abstract Background Element */}
                <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-accent/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </div>
            );
          })
        )}
      </div>

      {/* Network Alert Module */}
      <div className="glass-card p-10 bg-gradient-to-br from-white/[0.03] to-transparent border-l-4 border-l-secondary flex items-start gap-8 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <ShieldCheck size={120} className="text-white" />
         </div>
         <div className="w-16 h-16 rounded-2xl bg-secondary/10 border border-secondary/20 flex items-center justify-center text-secondary shrink-0 shadow-lg shadow-secondary/5">
            <AlertCircle size={28} />
         </div>
         <div className="space-y-3 relative z-10">
            <h4 className="text-lg font-display font-black text-white uppercase tracking-widest">Insolvency Protocol</h4>
            <p className="text-sm text-muted leading-relaxed max-w-3xl italic">
              Nodes exceeding <strong className="text-secondary font-black">90% credit utilization</strong> are flagged for liquidity audit. 
              Breaching the 100% threshold will result in automated inventory lockouts and terminal restrictions. 
              Vui lòng thực hiện thanh toán đối soát công nợ trước khi tiếp tục nâng mức hạn mức tín dụng.
            </p>
         </div>
      </div>
    </div>
  );
}

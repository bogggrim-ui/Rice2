import { OnboardingService } from "@/application/use-cases/OnboardingService";
import { approveKycAction } from "@/app/actions/onboarding";
import { 
  ShieldCheck, 
  UserPlus, 
  Mail, 
  Phone, 
  Hash, 
  Calendar,
  CheckCircle2,
  AlertCircle,
  Building2,
  Users,
  Fingerprint,
  FileCheck,
  Zap
} from "lucide-react";

const onboardingService = new OnboardingService();

export default async function AdminKycPage() {
  const pendingUsers = await onboardingService.getPendingKyc();

  return (
    <div className="space-y-12 animate-in fade-in-0 slide-in-from-bottom-8 duration-1000 pb-20">
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-10">
        <div className="space-y-2">
           <div className="flex items-center gap-2 text-muted mb-2">
              <Fingerprint size={14} className="text-accent" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">Identity Protocol</span>
           </div>
           <h1 className="text-5xl font-display font-black text-white tracking-tighter">Trust & Safety</h1>
           <p className="text-muted font-medium text-sm flex items-center gap-2">
             <ShieldCheck className="w-4 h-4 text-accent" /> Validating new architectural nodes for network expansion.
           </p>
        </div>

        <div className="flex items-center gap-4">
           <div className="glass-card px-8 py-6 flex flex-col items-end gap-1 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 group-hover:scale-[2] transition-transform duration-700">
                 <ShieldCheck size={64} className="text-white" />
              </div>
              <span className="text-[10px] font-black text-muted uppercase tracking-widest relative z-10 text-right">Pending Validation</span>
              <p className="text-3xl font-display font-black text-info tracking-tight relative z-10">{pendingUsers.length}</p>
           </div>
        </div>
      </div>

      {/* Main Queue Segment */}
      <div className="grid grid-cols-1 gap-8">
        {pendingUsers.length === 0 ? (
          <div className="glass-card p-32 flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden backdrop-blur-3xl group">
             <div className="absolute inset-0 bg-gradient-to-tr from-success/5 via-transparent to-transparent" />
             <div className="w-24 h-24 rounded-[2rem] bg-white/5 border-2 border-dashed border-white/10 flex items-center justify-center text-white/10 mb-4 group-hover:border-success/40 group-hover:text-success/40 transition-all duration-700">
                <CheckCircle2 size={48} />
             </div>
             <div className="space-y-2 relative z-10">
                <h3 className="text-2xl font-display font-black text-white uppercase tracking-tighter">Queue Terminal Empty</h3>
                <p className="text-muted max-w-sm mx-auto text-sm font-medium italic">No active nodes awaiting identity verification at this cycle.</p>
             </div>
          </div>
        ) : (
          pendingUsers.map((u) => (
            <div key={u.id} className="glass-card group overflow-hidden border-0 relative hover:shadow-[0_0_60px_-15px_rgba(34,197,94,0.1)] transition-all active:scale-[0.995]">
              {/* Strategic Accent Bar */}
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-info via-accent to-secondary opacity-50 group-hover:opacity-100 transition-opacity" />
              
              <div className="p-10 flex flex-col xl:flex-row xl:items-center justify-between gap-10 relative z-10">
                {/* User Architecture View */}
                <div className="flex items-start gap-8">
                   <div className="relative">
                      <div className="w-20 h-20 rounded-[1.5rem] bg-white/5 border border-white/10 flex items-center justify-center text-white/20 group-hover:text-accent group-hover:border-accent/40 transition-all duration-500 shadow-inner group-hover:shadow-accent/5">
                         <UserPlus size={40} />
                      </div>
                      <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl bg-bg-primary text-secondary border border-white/10 flex items-center justify-center shadow-2xl">
                         <Hash size={16} className="font-black" />
                      </div>
                   </div>
                   <div className="space-y-4">
                      <div className="space-y-1">
                         <h3 className="text-3xl font-display font-black text-white tracking-tighter group-hover:translate-x-1 transition-transform">{u.name}</h3>
                         <p className="text-[10px] font-black text-muted uppercase tracking-[0.3em] flex items-center gap-2">
                           <Zap size={10} className="text-accent" /> Node Initialization Request
                         </p>
                      </div>
                      <div className="flex flex-wrap gap-x-8 gap-y-3">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted"><Mail size={14} /></div>
                            <span className="text-sm font-bold text-white/70">{u.email}</span>
                         </div>
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted"><Phone size={14} /></div>
                            <span className="text-sm font-bold text-white/70">{u.phone}</span>
                         </div>
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent"><Hash size={14} /></div>
                            <span className="text-sm font-black text-accent tracking-widest uppercase">ID: {(u as any).kycIdNumber || "NOT_SUPPLIED"}</span>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Tactical Actions Grid */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-6">
                  <div className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl hidden xl:flex flex-col justify-center gap-1 group-hover:bg-white/[0.08] transition-colors">
                     <span className="text-[9px] font-black text-muted uppercase tracking-[0.25em]">Compliance Status</span>
                     <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-info shadow-[0_0_8px_#3B82F6]" />
                        <span className="text-[10px] font-black text-info uppercase tracking-widest">Awaiting Protocol</span>
                     </div>
                  </div>
                  
                  <div className="flex gap-4">
                    <form action={async (formData) => { "use server"; await approveKycAction(formData); }} className="flex-1 sm:flex-none">
                      <input type="hidden" name="userId" value={u.id} />
                      <input type="hidden" name="role" value="PARTNER" />
                      <button type="submit" className="w-full sm:px-10 py-5 bg-white/5 border border-white/10 text-white font-display font-black rounded-2xl hover:bg-white/10 hover:border-white/20 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-[10px]">
                        <Users size={18} className="text-muted group-hover:text-white" />
                        Duyệt Partner
                      </button>
                    </form>
                    
                    <form action={async (formData) => { "use server"; await approveKycAction(formData); }} className="flex-1 sm:flex-none">
                      <input type="hidden" name="userId" value={u.id} />
                      <input type="hidden" name="role" value="AGENCY" />
                      <button type="submit" className="w-full sm:px-10 py-5 bg-accent text-bg-primary font-display font-black rounded-2xl hover:shadow-[0_0_50px_-5px_rgba(255,215,0,0.4)] hover:scale-[1.03] active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-2xl uppercase tracking-widest text-[10px]">
                        <Building2 size={18} />
                        Duyệt Agency
                      </button>
                    </form>
                  </div>
                </div>
              </div>
              
              {/* Dynamic Abstract Background Elements */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-[100px] -mr-48 -mt-48 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-info/5 rounded-full blur-[100px] -ml-48 -mb-48 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ))
        )}
      </div>

      {/* Protocol Advisory Segment */}
      <div className="glass-card p-10 bg-gradient-to-br from-white/[0.03] to-transparent border-l-4 border-l-accent flex items-start gap-8 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <FileCheck size={120} className="text-white" />
         </div>
         <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0 shadow-lg shadow-accent/5">
            <AlertCircle size={28} />
         </div>
         <div className="space-y-3 relative z-10">
            <h4 className="text-lg font-display font-black text-white uppercase tracking-widest">Protocol Advisory</h4>
            <p className="text-sm text-muted leading-relaxed max-w-3xl italic">
              Verification triggers systemic shifts in the network architecture. 
              <strong className="text-accent ml-1 font-black">Partner nodes</strong> activate Tier 1-2 commission protocols automatically. 
              <strong className="text-secondary ml-1 font-black">Agency nodes</strong> unlock child-terminal management and premium liquidation rates. 
              Always cross-reference institutional tax IDs before node initialization.
            </p>
         </div>
      </div>
    </div>
  );
}

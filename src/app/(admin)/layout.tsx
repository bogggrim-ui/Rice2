import { auth } from "@/infrastructure/auth/auth";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  
  if (session?.user?.role !== "ADMIN") {
    redirect("/");
  }

  const navItems = [
    { label: "Dashboard", href: "/admin/dashboard", icon: "📊" },
    { label: "Sản phẩm", href: "/admin/products", icon: "📦" },
    { label: "Kho hàng", href: "/admin/inventory", icon: "🏠" },
    { label: "Đơn hàng", href: "/admin/orders", icon: "📝" },
    { label: "Đại lý", href: "/admin/agencies", icon: "🤝" },
    { label: "Hoa hồng", href: "/admin/commissions", icon: "💰" },
    { label: "Nhật ký", href: "/admin/audit", icon: "📓" },
    { label: "Cài đặt", href: "/admin/settings", icon: "⚙️" },
  ];

  return (
    <div className="flex min-h-screen bg-transparent">
      {/* Premium Glass Sidebar */}
      <aside className="fixed left-6 top-6 bottom-6 w-72 glass-card border-white/5 z-50 flex flex-col overflow-hidden">
        <div className="p-8 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-bg-primary text-xl shadow-[0_0_20px_rgba(255,215,0,0.3)]">
              🌾
            </div>
            <div>
              <h2 className="text-xl font-display font-black text-white tracking-tight">Oryza <span className="text-accent font-extrabold uppercase tracking-widest text-[16px] block">Elite</span></h2>
              <span className="text-[10px] text-muted uppercase tracking-[0.2em] font-bold">Admin Panel</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => (
            <Link 
              key={item.href}
              href={item.href} 
              className="flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 group hover:bg-white/5 hover:text-accent"
            >
              <span className="text-lg opacity-70 group-hover:opacity-100 transition-opacity">{item.icon}</span>
              <span className="tracking-wide group-hover:translate-x-1 transition-transform">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5 bg-white/[0.02]">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full border-2 border-accent/20 p-0.5">
               <div className="w-full h-full rounded-full bg-accent/10 flex items-center justify-center text-accent text-xs font-bold">
                 {session.user?.name?.[0]}
               </div>
            </div>
            <div className="flex-1 min-w-0">
               <p className="text-xs font-bold text-white truncate">{session.user?.name}</p>
               <p className="text-[10px] text-muted uppercase tracking-tighter">Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-80 p-8 pt-6 relative">
        {/* Floating Topbar */}
        <header className="flex items-center justify-between mb-12 glass-card px-8 py-4 border-white/5 mx-2">
          <div className="flex items-center gap-4">
            <span className="text-muted text-xs uppercase tracking-widest font-medium">Status:</span>
            <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-bold text-green-500 leading-none">SYSTEM ONLINE</span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <button className="text-muted hover:text-white transition-colors text-sm">
               <span className="sr-only">Notifications</span>
               🔔
            </button>
            <div className="h-4 w-[1px] bg-white/10" />
            <button className="text-danger text-[10px] font-bold uppercase tracking-widest hover:underline decoration-danger/30 underline-offset-4">
              Đăng xuất
            </button>
          </div>
        </header>

        <section className="relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {children}
        </section>
      </main>
    </div>
  );
}

import { auth } from "@/infrastructure/auth/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { 
  Package,
  ShoppingCart,
  LayoutDashboard,
  CheckSquare,
  User,
  LogOut,
  Store
} from "lucide-react";

export default async function AgencyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  
  if (session?.user?.role !== "AGENCY" && session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#0f172a]">
      {/* Agency Top Navbar */}
      <header className="sticky top-0 z-50 bg-[#0f172a]/90 backdrop-blur-md border-b border-white/10">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/agency/dashboard" className="flex items-center gap-2 text-white">
              <Store className="text-accent" size={24} />
              <span className="font-display font-black text-xl tracking-tight">RICE<span className="text-accent">AGENCY</span></span>
            </Link>

            <nav className="hidden md:flex items-center gap-2">
              <Link href="/agency/dashboard" className="px-4 py-2 rounded-xl text-sm font-bold text-white/70 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2">
                <LayoutDashboard size={16} /> Tổng quan
              </Link>
              <Link href="/agency/pos" className="px-4 py-2 rounded-xl text-sm font-bold text-white/70 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2">
                <ShoppingCart size={16} /> Điểm bán POS
              </Link>
              <Link href="/agency/fulfillment" className="px-4 py-2 rounded-xl text-sm font-bold text-white/70 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2">
                <CheckSquare size={16} /> Đơn trực tuyến
              </Link>
              <Link href="/agency/inventory" className="px-4 py-2 rounded-xl text-sm font-bold text-white/70 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2">
                <Package size={16} /> Kho hàng
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
               <p className="text-sm font-bold text-white">{session.user.name}</p>
               <p className="text-[10px] text-accent uppercase tracking-widest font-black">Agency Partner</p>
             </div>
             <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white">
               <User size={18} />
             </div>
             <Link href="/api/auth/signout" className="w-10 h-10 rounded-full hover:bg-error/20 hover:text-error transition-colors flex items-center justify-center text-white/50">
               <LogOut size={18} />
             </Link>
          </div>
        </div>
      </header>

      {/* Main Area */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}

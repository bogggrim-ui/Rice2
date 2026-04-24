import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { redirect } from "next/navigation";
import { Users, Search, Share2 } from "lucide-react";
import { NetworkGraph } from "@/components/marketplace/NetworkGraph";

export default async function NetworkTreePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  // Fetch 3 levels of network
  const f1Data = await prisma.user.findMany({
    where: { uplineId: session.user.id },
    include: {
      downlines: {
        include: {
          downlines: true
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  const totalF1 = f1Data.length;
  const totalF2 = f1Data.reduce((acc, curr) => acc + curr.downlines.length, 0);
  const totalF3 = f1Data.reduce((acc, curr) => acc + curr.downlines.reduce((a, c) => a + c.downlines.length, 0), 0);
  const totalMembers = totalF1 + totalF2 + totalF3;

  return (
    <div className="network-container p-4 lg:p-8 max-w-[1600px] mx-auto min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tighter">Hệ thống mạng lưới</h1>
          <p className="text-slate-500 font-medium">Bản đồ tăng trưởng và cơ cấu đội nhóm của bạn</p>
        </div>
        
        <div className="flex flex-wrap gap-4">
           <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-3xl flex items-center gap-4 shadow-sm">
             <div className="w-10 h-10 bg-blue-500/10 rounded-2xl flex items-center justify-center">
               <Users className="text-blue-500" size={20} />
             </div>
             <div>
               <label className="text-[10px] uppercase font-bold text-slate-400 block">Tổng nhân sự</label>
               <span className="text-xl font-black">{totalMembers}</span>
             </div>
           </div>

           <div className="bg-slate-900 text-white p-4 rounded-3xl flex items-center gap-4 shadow-xl shadow-slate-900/10">
             <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center">
               <Share2 size={20} />
             </div>
             <div>
               <label className="text-[10px] uppercase font-bold opacity-60 block">Mã giới thiệu</label>
               <span className="text-sm font-bold font-mono">{session.user.id?.slice(0, 8).toUpperCase()}</span>
             </div>
           </div>
        </div>
      </div>

      {/* Network Stats Bar */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-blue-600 p-4 rounded-2xl text-white">
          <div className="text-[10px] font-bold opacity-60 uppercase mb-1">Cấp độ F1</div>
          <div className="text-2xl font-black">{totalF1}</div>
        </div>
        <div className="bg-purple-600 p-4 rounded-2xl text-white">
          <div className="text-[10px] font-bold opacity-60 uppercase mb-1">Cấp độ F2</div>
          <div className="text-2xl font-black">{totalF2}</div>
        </div>
        <div className="bg-indigo-600 p-4 rounded-2xl text-white">
          <div className="text-[10px] font-bold opacity-60 uppercase mb-1">Cấp độ F3</div>
          <div className="text-2xl font-black">{totalF3}</div>
        </div>
      </div>

      {/* Interactive Graph Section */}
      <div className="relative">
        <div className="absolute top-6 left-6 z-10 flex gap-2">
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-2 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
             <Search size={14} className="text-slate-400" />
             <input type="text" placeholder="Tìm thành viên..." className="bg-transparent border-none text-xs focus:ring-0 w-32" />
          </div>
        </div>
        
        {totalMembers > 0 ? (
          <NetworkGraph data={f1Data as any} rootName={session.user.name || "Manager"} />
        ) : (
          <div className="flex flex-col items-center justify-center py-40 bg-slate-100 dark:bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
             <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mb-6 shadow-sm">
                <Users size={32} className="text-slate-300" />
             </div>
             <h3 className="text-xl font-bold text-slate-400">Chưa tìm thấy thành viên?</h3>
             <p className="text-slate-400 max-w-sm text-center mt-2 text-sm">Hãy gửi link giới thiệu của bạn cho bạn bè và đối tác để bắt đầu xây dựng đội ngũ kinh doanh.</p>
             <button className="mt-8 px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:scale-105 transition-transform active:scale-95">Chia sẻ ngay</button>
          </div>
        )}
      </div>

      <div className="mt-12 p-8 bg-blue-50 dark:bg-blue-900/10 rounded-[2rem] border border-blue-100 dark:border-blue-800/30">
        <h4 className="font-bold flex items-center gap-2 text-blue-800 dark:text-blue-300 mb-4">
          <Share2 size={18} />
          Mẹo tăng trưởng mạng lưới
        </h4>
        <ul className="grid md:grid-cols-2 gap-4 text-xs text-blue-700/70 dark:text-blue-300/50 leading-relaxed list-disc pl-4">
          <li>Tích cực hỗ trợ nhánh F1 để họ có thể mở rộng nhanh chóng xuống F2.</li>
          <li>Chia sẻ kiến thức về sản phẩm gạo đóng gói để tăng tỷ lệ chốt đơn hàng.</li>
          <li>Tổ chức các buổi họp nhóm định kỳ để thúc đẩy tinh thần đồng đội.</li>
          <li>Theo dõi báo cáo hoa hồng để nhận diện các hạt giống tiềm năng trong hệ thống.</li>
        </ul>
      </div>
    </div>
  );
}

export const runtime = 'edge';

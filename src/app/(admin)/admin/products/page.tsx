import { InventoryService } from "@/application/use-cases/InventoryService";
import { upsertProductAction } from "@/app/actions/products";
import { addStockAction } from "@/app/actions/inventory";
import { 
  Plus, 
  Package, 
  Image as ImageIcon, 
  TrendingUp, 
  ArrowUpRight,
  Database,
  Layers,
  ChevronRight,
  Zap
} from "lucide-react";

const inventoryService = new InventoryService();

export default async function AdminProductsPage() {
  const products = await inventoryService.getInventoryOverview();

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-white/5 text-muted text-[10px] font-black px-3 py-1 rounded-full border border-white/10 uppercase tracking-[0.2em]">
              Central Repository
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-black text-white tracking-tighter">
            Kho hàng & <span className="text-accent text-glow-gold">Sản phẩm</span>
          </h1>
          <p className="text-muted font-medium flex items-center gap-2">
            <Database className="w-4 h-4 text-accent" /> Quản lý danh mục và điều phối tồn kho hệ thống toàn cầu.
          </p>
        </div>
        
        <div className="flex gap-4">
           <button className="px-6 py-3 bg-white/5 border border-white/10 text-white font-bold rounded-2xl flex items-center gap-2 hover:bg-white/10 transition-all">
             <Layers size={18} />
             Xuất báo cáo
           </button>
           <button className="px-8 py-3 bg-accent text-bg-primary font-bold rounded-2xl flex items-center gap-2 shadow-[0_0_30px_-5px_rgba(255,215,0,0.4)] hover:scale-105 active:scale-95 transition-all">
             <Plus size={18} />
             Thêm mới
           </button>
        </div>
      </div>

      {/* Product List / Table Section */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="px-8 py-6 text-[10px] font-black text-muted uppercase tracking-[0.2em]">Sản phẩm & SKU</th>
                <th className="px-8 py-6 text-[10px] font-black text-muted uppercase tracking-[0.2em]">Đóng gói</th>
                <th className="px-8 py-6 text-[10px] font-black text-muted uppercase tracking-[0.2em]">Giá niêm yết</th>
                <th className="px-8 py-6 text-[10px] font-black text-muted uppercase tracking-[0.2em]">Tồn kho (KG)</th>
                <th className="px-8 py-6 text-right text-[10px] font-black text-muted uppercase tracking-[0.2em]">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {products.map((p) => (
                <tr key={p.id} className="group hover:bg-white/[0.03] transition-colors duration-300">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-5">
                      <div className="relative">
                        {p.images && p.images[0] ? (
                          <img src={p.images[0]} className="w-12 h-12 rounded-2xl object-cover bg-bg-secondary border border-white/10 shadow-lg" alt={p.name} />
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-bg-secondary border border-white/10 flex items-center justify-center text-muted group-hover:text-accent transition-colors">
                             <ImageIcon size={20} />
                          </div>
                        )}
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-bg-secondary border border-white/10 rounded-full flex items-center justify-center text-[8px] text-accent">
                          <Zap size={8} fill="currentColor" />
                        </div>
                      </div>
                      <div>
                        <div className="font-display font-bold text-white text-base group-hover:text-accent transition-colors tracking-tight">{p.name}</div>
                        <div className="text-[10px] font-black text-muted tracking-[0.1em] mt-0.5">{p.sku}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="text-sm font-bold text-white/70 italic">{Number(p.weightKg)} {p.unit}</span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="text-base font-black text-white">{Number(p.basePrice).toLocaleString()}₫</span>
                      <span className="text-[8px] text-success font-bold flex items-center gap-1 mt-0.5 uppercase tracking-tighter">
                         <TrendingUp size={8} /> MSRP Active
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-xl text-[10px] font-black border ${
                      p.stock > 100 
                        ? "bg-success/5 text-success border-success/20" 
                        : "bg-error/5 text-error border-error/20"
                    }`}>
                      <Package size={12} className={p.stock > 100 ? "text-success" : "text-error"} />
                      {p.stock.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-3 translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
                       <button className="p-3 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-accent hover:text-bg-primary transition-all">
                         <Plus size={16} />
                       </button>
                       <button className="p-3 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-all">
                         <ChevronRight size={16} />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upsert Workspace Section */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-stretch">
        <div className="lg:col-span-3 glass-card p-1 bg-gradient-to-br from-accent/20 to-transparent">
          <div className="bg-bg-secondary/40 backdrop-blur-3xl p-10 h-full rounded-[2.5rem] relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-3xl font-display font-black text-white mb-2 tracking-tighter">
                Thêm Giống <span className="text-accent text-glow-gold">Gạo Mới</span>
              </h2>
              <p className="text-muted font-medium mb-10">Kiến tạo sản phẩm vào chuỗi cung ứng Oryza Elite.</p>
              
              <form action={async (fd) => { "use server"; await upsertProductAction(fd); }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black text-muted uppercase tracking-[0.2em] ml-2">Tên sản phẩm</label>
                    <input name="name" placeholder="Vd: Gạo ST25 Thượng Hạng" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl placeholder:text-white/20 text-sm focus:border-accent/40 outline-none transition-all text-white font-bold" required />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted uppercase tracking-[0.2em] ml-2">Mã SKU</label>
                    <input name="sku" placeholder="Vd: ST25-PREMIUM-5KG" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl placeholder:text-white/20 text-sm focus:border-accent/40 outline-none transition-all text-white" required />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted uppercase tracking-[0.2em] ml-2">Khối lượng (KG)</label>
                    <input name="weightKg" type="number" placeholder="5" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl placeholder:text-white/20 text-sm focus:border-accent/40 outline-none transition-all text-white" required />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted uppercase tracking-[0.2em] ml-2">Giá niêm yết (₫)</label>
                    <input name="basePrice" type="number" placeholder="Vd: 350000" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl placeholder:text-white/20 text-sm focus:border-accent/40 outline-none transition-all text-accent font-black text-lg" required />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted uppercase tracking-[0.2em] ml-2">Ảnh minh họa (URL)</label>
                    <input name="imageUrl" placeholder="https://..." className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl placeholder:text-white/20 text-sm focus:border-accent/40 outline-none transition-all text-white" />
                  </div>
                </div>
                
                <div className="pt-6">
                  <button type="submit" className="group w-full py-6 bg-accent text-bg-primary font-display font-black rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_40px_-10px_rgba(255,215,0,0.3)] uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3">
                    <Plus size={18} />
                    Khởi tạo danh mục sản phẩm
                    <ArrowUpRight size={18} className="translate-x-0 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 glass-card p-10 flex flex-col justify-center items-center text-center space-y-8 relative overflow-hidden bg-gradient-to-b from-white/[0.05] to-transparent">
           <div className="relative z-10">
             <div className="w-24 h-24 rounded-[2rem] bg-accent/20 border border-accent/30 flex items-center justify-center mb-6 mx-auto shadow-[0_0_30px_-5px_rgba(255,215,0,0.2)]">
                <Package size={40} className="text-accent" />
             </div>
             <h3 className="text-2xl font-display font-black text-white mb-3">Tối ưu hóa luồng dữ liệu</h3>
             <p className="text-xs text-muted leading-relaxed font-bold tracking-wide">
               Mỗi sản phẩm mới sẽ được tự động đồng bộ hóa với hệ thống quản lý kho (WMS) và cập nhật bảng giá toàn mạng lưới đối tác ngay lập tức.
             </p>
           </div>
           
           <div className="w-full pt-8 grid grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                 <p className="text-[8px] text-muted uppercase font-black tracking-widest mb-1">Dung lượng kho</p>
                 <p className="text-lg font-display font-black text-white">85.4%</p>
              </div>
              <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                 <p className="text-[8px] text-muted uppercase font-black tracking-widest mb-1">Năng lực xử lý</p>
                 <p className="text-lg font-display font-black text-success">HIGH</p>
              </div>
           </div>

           <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-accent/5 rounded-full blur-[120px]" />
        </div>
      </div>
    </div>
  );
}

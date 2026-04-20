import { InventoryService } from "@/application/use-cases/InventoryService";
import { upsertProductAction } from "@/app/actions/products";
import { addStockAction } from "@/app/actions/inventory";
import { Plus, Package, Image as ImageIcon } from "lucide-react";
import "../../admin.css";

const inventoryService = new InventoryService();

export default async function AdminProductsPage() {
  const products = await inventoryService.getInventoryOverview();

  return (
    <div className="admin-container">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter">Kho hàng & Sản phẩm</h1>
          <p className="text-slate-500 mt-2 font-medium">Quản lý danh mục và điều phối tồn kho hệ thống</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 active:scale-95">
          <Plus size={18} />
          Thêm mới
        </button>
      </div>

      <div className="grid grid-cols-1 gap-12">
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Quy cách</th>
                <th>Giá niêm yết</th>
                <th>Kho (KG)</th>
                <th className="text-right">Nhập hàng nhanh</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                  <td>
                    <div className="flex items-center gap-4">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} className="w-10 h-10 rounded-xl object-cover bg-slate-100" alt={p.name} />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                           <ImageIcon size={16} />
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-sm tracking-tight">{p.name}</div>
                        <div className="text-[10px] font-mono text-slate-400">{p.sku}</div>
                      </div>
                    </div>
                  </td>
                  <td className="font-medium text-sm">
                    {p.weightKg}{p.unit}
                  </td>
                  <td className="font-black text-blue-600">
                    {p.basePrice.toLocaleString()}₫
                  </td>
                  <td>
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black ${
                      p.stock > 100 ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10" : "bg-red-50 text-red-600 dark:bg-red-500/10"
                    }`}>
                      <Package size={10} />
                      {p.stock}
                    </div>
                  </td>
                  <td className="text-right">
                    <form action={addStockAction} className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <input type="hidden" name="productId" value={p.id} />
                      <input type="number" name="quantity" placeholder="SL" className="w-16 p-2 text-[10px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none" required />
                      <input type="number" name="costPrice" placeholder="Giá" className="w-20 p-2 text-[10px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none" required />
                      <button type="submit" className="p-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:scale-105 transition-transform">
                        <Plus size={12} />
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-slate-900 dark:bg-blue-600 p-10 rounded-[3rem] text-white overflow-hidden relative">
          <div className="relative z-10 w-full lg:w-2/3">
             <h2 className="text-3xl font-black mb-2">Thêm Giống gạo Mới</h2>
             <p className="opacity-60 mb-8 font-medium">Bổ sung sản phẩm mới vào hệ thống chuỗi cung ứng</p>
             
             <form action={upsertProductAction} className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <input name="name" placeholder="Tên loại gạo (Vd: Gạo Đài Thơm 8)" className="w-full p-4 bg-white/10 border border-white/20 rounded-2xl placeholder:text-white/30 text-sm focus:bg-white/20 outline-none transition-all" required />
                </div>
                <input name="sku" placeholder="Mã SKU (Vd: DT8-25KG)" className="p-4 bg-white/10 border border-white/20 rounded-2xl placeholder:text-white/30 text-sm outline-none" required />
                <input name="weightKg" type="number" placeholder="Khối lượng (Kg)" className="p-4 bg-white/10 border border-white/20 rounded-2xl placeholder:text-white/30 text-sm outline-none" required />
                <input name="basePrice" type="number" placeholder="Giá bán dự kiến (₫)" className="p-4 bg-white/10 border border-white/20 rounded-2xl placeholder:text-white/30 text-sm outline-none text-blue-300 font-bold" required />
                <input name="imageUrl" placeholder="Link ảnh minh họa" className="p-4 bg-white/10 border border-white/20 rounded-2xl placeholder:text-white/30 text-sm outline-none" />
                <div className="col-span-2 pt-4">
                  <button type="submit" className="w-full py-5 bg-white text-blue-600 font-black rounded-2xl hover:bg-blue-50 transition-colors shadow-2xl shadow-white/10 uppercase tracking-widest text-xs">
                    Kích hoạt sản phẩm mới
                  </button>
                </div>
             </form>
          </div>
          
          <div className="absolute top-[-20%] right-[-10%] opacity-10 pointer-events-none grayscale brightness-200">
             <Package size={400} />
          </div>
        </div>
      </div>
    </div>
  );
}

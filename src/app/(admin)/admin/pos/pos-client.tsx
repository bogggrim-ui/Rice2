"use client";

import { useState } from "react";
import { createOrderAction } from "@/app/actions/orders";
import { useRouter } from "next/navigation";
import { ShoppingCart, Trash2, MapPin, Package, Minus, Plus, X } from "lucide-react";

interface Product {
  id: string;
  name: string;
  sku: string;
  basePrice: any;
  totalStock: number;
}

interface CartItem extends Product {
  cartQty: number;
}

export default function POSClient({ initialProducts }: { initialProducts: Product[] }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.cartQty >= product.totalStock) return prev;
        return prev.map(item => 
          item.id === product.id ? { ...item, cartQty: item.cartQty + 1 } : item
        );
      }
      return [...prev, { ...product, cartQty: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQty = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQty = item.cartQty + delta;
        if (newQty < 1) return item;
        if (newQty > item.totalStock) return item;
        return { ...item, cartQty: newQty };
      }
      return item;
    }));
  };

  const total = cart.reduce((sum, item) => sum + (Number(item.basePrice) * item.cartQty), 0);

  const [shipping, setShipping] = useState({ name: "", phone: "", address: "", lat: 10.762622, lon: 106.660172 }); // Default to HCM

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    
    const items = cart.map(item => ({
      productId: item.id,
      quantity: item.cartQty,
      price: Number(item.basePrice)
    }));

    const res = await createOrderAction(items, shipping);
    
    if (res.success && res.orderId) {
      router.push(`/admin/orders/${res.orderId}`);
    } else {
      alert(res.error || "Có lỗi xảy ra");
      setLoading(false);
    }
  };

  const detectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setShipping(prev => ({ ...prev, lat: pos.coords.latitude, lon: pos.coords.longitude }));
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-[600px]">
      {/* Product List */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {initialProducts.map(p => (
            <div 
              key={p.id} 
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-3xl cursor-pointer hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 transition-all active:scale-95 group" 
              onClick={() => addToCart(p)}
            >
              <div className="mb-4">
                <div className="font-extrabold text-sm mb-0.5 tracking-tight">{p.name}</div>
                <div className="text-[10px] font-mono text-slate-400">{p.sku}</div>
              </div>
              <div className="flex justify-between items-end">
                <div className="font-black text-blue-600">{Number(p.basePrice).toLocaleString()}₫</div>
                <div className={`text-[10px] font-black px-2 py-0.5 rounded-full ${p.totalStock < 10 ? 'bg-red-500/10 text-red-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                  KHO: {p.totalStock}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart Sidebar */}
      <div className="lg:col-span-4 flex flex-col">
        <div className="bg-slate-900 dark:bg-slate-900 border border-slate-800 rounded-[2.5rem] flex flex-col h-full sticky top-8 text-white overflow-hidden">
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
            <h3 className="font-black text-lg flex items-center gap-2">
              <ShoppingCart size={20} className="text-blue-400" />
              Đơn hàng
            </h3>
            {cart.length > 0 && (
              <button onClick={() => setCart([])} className="text-[10px] font-bold text-white/30 hover:text-red-400 transition-colors flex items-center gap-1 uppercase">
                <Trash2 size={12} />
                Xóa tất cả
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 max-h-[400px]">
            {cart.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 text-white/20">
                <Package size={48} className="mb-4 opacity-50" />
                <p className="font-bold text-sm tracking-widest uppercase">Trống</p>
              </div>
            )}
            {cart.map(item => (
              <div key={item.id} className="bg-white/5 p-4 rounded-2xl flex justify-between items-center group">
                <div className="flex flex-col">
                  <span className="font-bold text-xs">{item.name}</span>
                  <small className="text-blue-400 font-black text-[10px] mt-1">{Number(item.basePrice).toLocaleString()}₫</small>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-black/40 p-1 rounded-xl">
                    <button onClick={(e) => { e.stopPropagation(); updateQty(item.id, -1); }} className="p-1 hover:text-blue-400 transition-colors">
                      <Minus size={14} />
                    </button>
                    <span className="w-5 text-center text-xs font-black">{item.cartQty}</span>
                    <button onClick={(e) => { e.stopPropagation(); updateQty(item.id, 1); }} className="p-1 hover:text-blue-400 transition-colors">
                      <Plus size={14} />
                    </button>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); removeFromCart(item.id); }} className="text-white/20 hover:text-red-500 transition-colors">
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 bg-white/5 border-t border-white/5 space-y-4">
            <div className="space-y-3">
              <input 
                placeholder="Tên khách hàng" 
                className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-sm placeholder:text-white/20 transition-all focus:border-blue-500 outline-none"
                value={shipping.name}
                onChange={e => setShipping(s => ({ ...s, name: e.target.value }))}
              />
              <input 
                placeholder="Số điện thoại" 
                className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-sm placeholder:text-white/20 transition-all focus:border-blue-500 outline-none"
                value={shipping.phone}
                onChange={e => setShipping(s => ({ ...s, phone: e.target.value }))}
              />
              <textarea 
                placeholder="Địa chỉ chi tiết" 
                className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-sm placeholder:text-white/20 h-20 transition-all focus:border-blue-500 outline-none resize-none"
                value={shipping.address}
                onChange={e => setShipping(s => ({ ...s, address: e.target.value }))}
              />
              <button onClick={detectLocation} className="w-full py-2 text-[10px] text-blue-400 font-black uppercase tracking-widest bg-blue-400/10 rounded-xl hover:bg-blue-400/20 transition-all flex items-center justify-center gap-2">
                <MapPin size={12} />
                Lấy tọa độ từ GPS
              </button>
            </div>

            <div className="pt-4 space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Tổng thanh toán</span>
                <span className="text-3xl font-black text-blue-400 tracking-tighter">{total.toLocaleString()}₫</span>
              </div>
              <button 
                className="w-full bg-blue-600 text-white font-black py-5 rounded-[1.5rem] hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-20 disabled:grayscale uppercase tracking-widest text-xs shadow-2xl shadow-blue-500/20" 
                disabled={cart.length === 0 || loading}
                onClick={handleCheckout}
              >
                {loading ? "Đang xử lý..." : "Xác nhận & In hóa đơn"}
              </button>
            </div>
          </div>
  );
}

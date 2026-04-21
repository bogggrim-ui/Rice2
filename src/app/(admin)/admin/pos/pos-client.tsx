"use client";

import { useState } from "react";
import { createOrderAction } from "@/app/actions/orders";
import { useRouter } from "next/navigation";
import { 
  ShoppingCart, 
  Trash2, 
  MapPin, 
  Package, 
  Minus, 
  Plus, 
  X, 
  Search, 
  CreditCard,
  User,
  Navigation,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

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
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  const filteredProducts = initialProducts.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

  const [shipping, setShipping] = useState({ name: "", phone: "", address: "", lat: 10.762622, lon: 106.660172 });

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
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      {/* Left Pane: Product Explorer */}
      <div className="xl:col-span-8 space-y-6">
        {/* Search Bar */}
        <div className="relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-accent transition-colors" size={20} />
          <input 
            placeholder="Tìm kiếm sản phẩm theo tên hoặc SKU..." 
            className="w-full bg-white/5 border border-white/10 text-white pl-16 pr-6 py-6 rounded-[2rem] focus:outline-none focus:border-accent focus:bg-white/[0.07] transition-all text-lg font-medium shadow-inner"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map(p => (
            <div 
              key={p.id} 
              className="glass-card group p-6 cursor-pointer hover:border-accent hover:shadow-[0_0_40px_-10px_rgba(255,215,0,0.2)] transition-all active:scale-[0.98] relative overflow-hidden"
              onClick={() => addToCart(p)}
            >
              <div className="flex justify-between items-start mb-6">
                 <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 group-hover:text-accent transition-colors">
                    <Package size={24} />
                 </div>
                 <span className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-widest ${
                   p.totalStock < 10 ? 'bg-danger/20 text-danger border border-danger/20' : 'bg-success/20 text-success border border-success/20'
                 }`}>
                   Kho: {p.totalStock}
                 </span>
              </div>

              <div className="space-y-4">
                 <div>
                    <h3 className="text-xl font-display font-black text-white group-hover:text-accent transition-colors truncate">{p.name}</h3>
                    <p className="text-[10px] font-black text-muted uppercase tracking-[0.2em]">{p.sku}</p>
                 </div>
                 
                 <div className="flex items-end justify-between">
                    <div className="font-display font-black text-2xl text-white tracking-tight">
                       {Number(p.basePrice).toLocaleString()}
                       <span className="text-xs ml-1 text-muted">₫</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-accent text-bg-primary flex items-center justify-center scale-0 group-hover:scale-100 transition-all duration-300">
                       <Plus size={18} className="font-black" />
                    </div>
                 </div>
              </div>

              {/* Decorative Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            </div>
          ))}
          
          {filteredProducts.length === 0 && (
            <div className="col-span-full py-20 text-center glass-card">
               <AlertCircle className="mx-auto text-muted mb-4" size={48} />
               <p className="text-muted font-bold uppercase tracking-widest">Không tìm thấy sản phẩm</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Pane: Checkout Sidebar */}
      <div className="xl:col-span-4 h-full">
        <div className="glass-card flex flex-col h-full sticky top-8 overflow-hidden border-t-4 border-t-accent shadow-2xl">
          {/* Cart Header */}
          <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/[0.03]">
            <div className="flex items-center gap-2">
               <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center text-accent">
                  <ShoppingCart size={20} />
               </div>
               <h3 className="font-display font-black text-white uppercase tracking-wider text-sm">Transaction</h3>
            </div>
            {cart.length > 0 && (
              <button 
                onClick={() => setCart([])} 
                className="text-[10px] font-black text-muted hover:text-danger transition-colors flex items-center gap-1 uppercase tracking-widest"
              >
                <Trash2 size={12} />
                Clear
              </button>
            )}
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 max-h-[calc(100vh-600px)] min-h-[250px]">
            {cart.length === 0 && (
               <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-30">
                  <Package size={64} className="text-white" />
                  <p className="text-sm font-black uppercase tracking-widest text-white">Cart is empty</p>
               </div>
            )}
            {cart.map(item => (
              <div key={item.id} className="relative group">
                <div className="bg-white/5 p-5 rounded-2xl border border-white/5 flex justify-between items-center group-hover:bg-white/[0.08] transition-all">
                  <div className="space-y-1">
                    <p className="font-bold text-white text-sm line-clamp-1">{item.name}</p>
                    <p className="text-xs font-black text-accent">{Number(item.basePrice).toLocaleString()}₫</p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 bg-bg-primary/50 p-1.5 rounded-xl border border-white/5">
                      <button 
                        onClick={(e) => { e.stopPropagation(); updateQty(item.id, -1); }} 
                        className="w-8 h-8 flex items-center justify-center bg-white/5 rounded-lg hover:bg-white/10 transition-colors text-white/50 hover:text-accent"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center text-sm font-black text-white">{item.cartQty}</span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); updateQty(item.id, 1); }} 
                        className="w-8 h-8 flex items-center justify-center bg-white/5 rounded-lg hover:bg-white/10 transition-colors text-white/50 hover:text-accent"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
                <button 
                   onClick={(e) => { e.stopPropagation(); removeFromCart(item.id); }} 
                   className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-danger text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                >
                   <X size={12} />
                </button>
              </div>
            ))}
          </div>

          {/* Customer & Totals */}
          <div className="p-8 bg-white/[0.02] border-t border-white/10 space-y-8">
            {/* Customer Details */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-muted mb-2">
                 <User size={14} />
                 <span className="text-[10px] font-black uppercase tracking-widest">Recipient Details</span>
              </div>
              <div className="grid grid-cols-1 gap-3">
                 <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
                    <input 
                      placeholder="Tên khách hàng..." 
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-sm font-medium focus:border-accent transition-all outline-none"
                      value={shipping.name}
                      onChange={e => setShipping(s => ({ ...s, name: e.target.value }))}
                    />
                 </div>
                 <div className="relative">
                    <Navigation className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
                    <input 
                      placeholder="Số điện thoại..." 
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-sm font-medium focus:border-accent transition-all outline-none"
                      value={shipping.phone}
                      onChange={e => setShipping(s => ({ ...s, phone: e.target.value }))}
                    />
                 </div>
                 <div className="relative">
                    <MapPin className="absolute left-4 top-4 text-muted" size={16} />
                    <textarea 
                      placeholder="Địa chỉ giao hàng chi tiết..." 
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-sm font-medium h-24 focus:border-accent transition-all outline-none resize-none"
                      value={shipping.address}
                      onChange={e => setShipping(s => ({ ...s, address: e.target.value }))}
                    />
                 </div>
              </div>
              <button 
                onClick={detectLocation} 
                className="w-full py-3 text-[10px] text-accent font-black uppercase tracking-widest bg-accent/5 border border-accent/20 rounded-xl hover:bg-accent hover:text-bg-primary transition-all flex items-center justify-center gap-2 group"
              >
                <Navigation size={12} className="group-hover:animate-bounce" />
                Lấy tọa độ từ GPS
              </button>
            </div>

            {/* Total Area */}
            <div className="pt-6 border-t border-white/10 space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted">Total Payable</span>
                <span className="text-4xl font-display font-black text-accent tracking-tighter">
                  {total.toLocaleString()}
                  <span className="text-sm ml-1 text-muted">₫</span>
                </span>
              </div>
              
              <button 
                className="w-full bg-info text-white font-display font-black py-6 rounded-2xl hover:shadow-[0_0_40px_-5px_rgba(59,130,246,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-20 disabled:grayscale uppercase tracking-widest text-sm flex items-center justify-center gap-3" 
                disabled={cart.length === 0 || loading}
                onClick={handleCheckout}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    Processing...
                  </div>
                ) : (
                  <>
                    <CreditCard size={18} />
                    Hoàn tất Đơn hàng
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

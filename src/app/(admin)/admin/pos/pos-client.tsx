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
  AlertCircle,
  Activity,
  Phone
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
    <div className="dashboard-grid">
      {/* Left Pane: Product Explorer */}
      <div className="col-8">
        <div className="flex-col" style={{ gap: '24px' }}>
          {/* Search Bar */}
          <div className="card-premium" style={{ padding: '12px' }}>
             <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search style={{ position: 'absolute', left: '20px', color: '#94a3b8' }} size={20} />
                <input 
                  placeholder="Tìm kiếm sản phẩm theo tên hoặc mã hiệu (SKU)..." 
                  style={{ 
                    width: '100%', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px',
                    padding: '16px 16px 16px 56px', fontSize: '16px', fontWeight: '600', outline: 'none',
                    transition: 'all 0.2s'
                  }}
                  className="pos-search-input"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
             </div>
          </div>

          {/* Product Grid */}
          <div className="dashboard-grid">
            {filteredProducts.map(p => (
              <div key={p.id} className="col-4">
                <div 
                  className="card-premium" 
                  style={{ 
                    padding: '24px', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s',
                    display: 'flex', flexDirection: 'column', gap: '16px', height: '100%'
                  }}
                  onClick={() => addToCart(p)}
                >
                  <div className="justify-between">
                     <div style={{ 
                       width: '48px', height: '48px', borderRadius: '12px', background: '#f8fafc', 
                       display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14532d',
                       border: '1px solid #f1f5f9'
                     }}>
                        <Package size={24} />
                     </div>
                     <span style={{ 
                       fontSize: '9px', fontWeight: '800', padding: '4px 8px', borderRadius: '4px',
                       background: p.totalStock < 10 ? '#fef2f2' : '#f0fdf4',
                       color: p.totalStock < 10 ? '#ef4444' : '#14532d',
                       textTransform: 'uppercase'
                     }}>
                       Kho: {p.totalStock}
                     </span>
                  </div>

                  <div className="flex-col" style={{ gap: '4px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '900', color: '#0f172a', lineHeight: '1.2' }}>{p.name}</h3>
                    <span style={{ fontSize: '10px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>{p.sku}</span>
                  </div>

                  <div className="justify-between" style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: '18px', fontWeight: '900', color: '#14532d' }}>
                      {Number(p.basePrice).toLocaleString()}
                      <span style={{ fontSize: '11px', marginLeft: '2px', opacity: 0.5 }}>₫</span>
                    </div>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#14532d', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                       <Plus size={18} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {filteredProducts.length === 0 && (
              <div className="col-12" style={{ padding: '60px', textAlign: 'center' }}>
                 <AlertCircle size={48} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
                 <p style={{ fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Không tìm thấy sản phẩm phù hợp</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Pane: Checkout Sidebar */}
      <div className="col-4">
        <div className="card-premium" style={{ padding: '0', position: 'sticky', top: '24px', overflow: 'hidden' }}>
          {/* Cart Header */}
          <div style={{ padding: '24px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="flex-row" style={{ gap: '12px' }}>
               <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#14532d', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShoppingCart size={20} />
               </div>
               <h3 style={{ fontSize: '14px', fontWeight: '900', textTransform: 'uppercase', color: '#0f172a' }}>Chi Tiết Giao Dịch</h3>
            </div>
            {cart.length > 0 && (
              <button 
                onClick={() => setCart([])} 
                style={{ fontSize: '11px', fontWeight: '800', color: '#ef4444', background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Trash2 size={12} />
                XÓA HẾT
              </button>
            )}
          </div>

          {/* Cart Items */}
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '350px', overflowY: 'auto' }}>
            {cart.length === 0 && (
               <div style={{ padding: '40px 0', textAlign: 'center', opacity: 0.3 }}>
                  <Package size={48} style={{ margin: '0 auto 12px' }} />
                  <p style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase' }}>Giỏ hàng đang trống</p>
               </div>
            )}
            {cart.map(item => (
              <div key={item.id} style={{ background: '#f8fafc', padding: '16px', borderRadius: '16px', border: '1px solid #f1f5f9', position: 'relative' }}>
                <div className="justify-between">
                  <div className="flex-col" style={{ gap: '2px', maxWidth: '60%' }}>
                    <p style={{ fontWeight: '800', fontSize: '13px', color: '#0f172a' }} className="truncate">{item.name}</p>
                    <p style={{ fontSize: '12px', fontWeight: '900', color: '#14532d' }}>{Number(item.basePrice).toLocaleString()}₫</p>
                  </div>
                  
                  <div className="flex-row" style={{ gap: '8px', background: 'white', padding: '4px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <button 
                      onClick={() => updateQty(item.id, -1)} 
                      style={{ width: '28px', height: '28px', borderRadius: '6px', background: '#f1f5f9', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <Minus size={12} />
                    </button>
                    <span style={{ width: '20px', textAlign: 'center', fontSize: '13px', fontWeight: '900' }}>{item.cartQty}</span>
                    <button 
                      onClick={() => updateQty(item.id, 1)} 
                      style={{ width: '28px', height: '28px', borderRadius: '6px', background: '#f1f5f9', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
                <button 
                   onClick={() => removeFromCart(item.id)} 
                   style={{ position: 'absolute', top: '-8px', right: '-8px', width: '20px', height: '20px', borderRadius: '50%', background: '#ef4444', color: 'white', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                >
                   <X size={10} />
                </button>
              </div>
            ))}
          </div>

          {/* Customer & Totals */}
          <div style={{ padding: '32px', background: '#f8fafc', borderTop: '1px solid #f1f5f9' }}>
            <div className="flex-col" style={{ gap: '20px' }}>
              <div className="flex-col" style={{ gap: '12px' }}>
                <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Thông Tin Người Nhận</span>
                <div className="flex-col" style={{ gap: '8px' }}>
                   <div style={{ position: 'relative' }}>
                      <User size={14} style={{ position: 'absolute', left: '16px', top: '14px', color: '#94a3b8' }} />
                      <input 
                        placeholder="Tên khách hàng..." 
                        style={{ width: '100%', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 12px 12px 40px', fontSize: '14px', fontWeight: '600', outline: 'none' }}
                        value={shipping.name}
                        onChange={e => setShipping(s => ({ ...s, name: e.target.value }))}
                      />
                   </div>
                   <div style={{ position: 'relative' }}>
                      <Phone size={14} style={{ position: 'absolute', left: '16px', top: '14px', color: '#94a3b8' }} />
                      <input 
                        placeholder="Số điện thoại..." 
                        style={{ width: '100%', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 12px 12px 40px', fontSize: '14px', fontWeight: '600', outline: 'none' }}
                        value={shipping.phone}
                        onChange={e => setShipping(s => ({ ...s, phone: e.target.value }))}
                      />
                   </div>
                   <div style={{ position: 'relative' }}>
                      <MapPin size={14} style={{ position: 'absolute', left: '16px', top: '14px', color: '#94a3b8' }} />
                      <textarea 
                        placeholder="Địa chỉ giao hàng..." 
                        style={{ width: '100%', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 12px 12px 40px', fontSize: '14px', fontWeight: '600', outline: 'none', minHeight: '80px', resize: 'none' }}
                        value={shipping.address}
                        onChange={e => setShipping(s => ({ ...s, address: e.target.value }))}
                      />
                   </div>
                </div>
                <button 
                  onClick={detectLocation} 
                  style={{ width: '100%', padding: '12px', background: 'white', border: '1px solid #14532d', color: '#14532d', borderRadius: '12px', fontSize: '11px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <Navigation size={12} />
                  LẤY TỌA ĐỘ GPS
                </button>
              </div>

              <div style={{ paddingTop: '24px', borderTop: '1px solid #e2e8f0' }}>
                <div className="justify-between" style={{ marginBottom: '24px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Tổng Thanh Toán</span>
                  <div style={{ textAlign: 'right' }}>
                     <span style={{ fontSize: '32px', fontWeight: '900', color: '#14532d', letterSpacing: '-1px' }}>
                        {total.toLocaleString()}
                     </span>
                     <span style={{ fontSize: '14px', marginLeft: '4px', fontWeight: '800', color: '#94a3b8' }}>₫</span>
                  </div>
                </div>
                
                <button 
                  className="btn-primary" 
                  style={{ width: '100%', padding: '20px', borderRadius: '16px', fontSize: '14px', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}
                  disabled={cart.length === 0 || loading}
                  onClick={handleCheckout}
                >
                  {loading ? (
                    <>
                      <div style={{ width: '16px', height: '16px', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%' }} className="animate-spin" />
                      ĐANG XỬ LÝ...
                    </>
                  ) : (
                    <>
                      <CreditCard size={20} />
                      HOÀN TẤT ĐƠN HÀNG
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

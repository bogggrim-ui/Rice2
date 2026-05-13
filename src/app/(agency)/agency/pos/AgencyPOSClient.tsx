"use client";

import { useState, useEffect, useRef } from "react";
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  ScanLine,
  X,
  QrCode,
} from "lucide-react";
import "../pos.css";

export type AgencyPosProduct = {
  id: string;
  name: string;
  price: number;
  img: string;
  stock: number;
  barcode: string;
};

export default function AgencyPOSClient({ products }: { products: AgencyPosProduct[] }) {
  const [cart, setCart] = useState<{ product: AgencyPosProduct; qty: number }[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showQR, setShowQR] = useState(false);
  const barcodeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F12") {
        e.preventDefault();
        if (cart.length > 0) setShowQR(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cart]);

  const addToCart = (product: AgencyPosProduct) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === id) {
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : item;
          }
          return item;
        })
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== id));
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim().toLowerCase();
    const product = products.find(
      (p) => p.barcode.toLowerCase() === q || p.id.toLowerCase() === q
    );
    if (product) {
      addToCart(product);
      setSearchTerm("");
    }
  };

  const total = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.barcode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pos-layout">
      <div className="pos-grid-area">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "8px",
          }}
        >
          <h1
            className="font-display-nexus"
            style={{
              fontSize: "28px",
              color: "#0f172a",
              fontWeight: "800",
              letterSpacing: "-0.5px",
            }}
          >
            Điểm Bán Lẻ (POS)
          </h1>
          <div className="status-pill success">
            <ScanLine size={14} style={{ marginRight: "6px", display: "inline" }} />
            Scanner Active
          </div>
        </div>

        <form onSubmit={handleBarcodeSubmit} className="pos-search-bar">
          <Search size={20} color="#94a3b8" />
          <input
            ref={barcodeInputRef}
            autoFocus
            type="text"
            placeholder="Quét mã vạch, mã sản phẩm hoặc tìm tên..."
            className="pos-search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </form>

        <div className="pos-products-grid">
          {filteredProducts.length === 0 ? (
            <p style={{ gridColumn: "1 / -1", color: "#64748b", fontSize: "14px" }}>
              Chưa có sản phẩm hoạt động trong kho dữ liệu. Thêm sản phẩm từ quản trị.
            </p>
          ) : (
            filteredProducts.map((product) => (
              <div
                key={product.id}
                className="pos-product-card"
                onClick={() => addToCart(product)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    addToCart(product);
                  }
                }}
                role="button"
                tabIndex={0}
              >
                <img src={product.img} alt={product.name} className="pos-product-img" />
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: "800",
                      color: "#64748b",
                      letterSpacing: "0.5px",
                    }}
                  >
                    {product.barcode}
                  </span>
                  <h3
                    style={{
                      fontSize: "14px",
                      fontWeight: "700",
                      color: "#0f172a",
                      lineHeight: "1.4",
                    }}
                  >
                    {product.name}
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: "4px",
                    }}
                  >
                    <span style={{ fontSize: "15px", fontWeight: "800", color: "#14532d" }}>
                      {product.price.toLocaleString()}đ
                    </span>
                    <span style={{ fontSize: "11px", color: "#64748b" }}>Tồn: {product.stock}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="pos-cart-area">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            paddingBottom: "16px",
            borderBottom: "2px dashed #f1f5f9",
          }}
        >
          <div style={{ padding: "10px", background: "#f0fdf4", borderRadius: "12px", color: "#166534" }}>
            <ShoppingBag size={24} />
          </div>
          <div>
            <h2 className="font-display-nexus" style={{ fontSize: "20px", fontWeight: "800" }}>
              Giỏ hàng
            </h2>
            <span style={{ fontSize: "13px", color: "#64748b", fontWeight: "500" }}>
              {cart.length} sản phẩm
            </span>
          </div>
        </div>

        <div className="pos-cart-items">
          {cart.length === 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                color: "#94a3b8",
                gap: "12px",
              }}
            >
              <ScanLine size={48} style={{ opacity: 0.2 }} />
              <span style={{ fontSize: "14px", fontWeight: "500" }}>Chưa có sản phẩm nào</span>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.product.id} className="pos-cart-item">
                <div style={{ flex: 1 }}>
                  <h4
                    style={{
                      fontSize: "14px",
                      fontWeight: "700",
                      color: "#0f172a",
                      marginBottom: "4px",
                    }}
                  >
                    {item.product.name}
                  </h4>
                  <span style={{ fontSize: "13px", fontWeight: "800", color: "#14532d" }}>
                    {item.product.price.toLocaleString()}đ
                  </span>
                </div>
                <div className="pos-qty-controls">
                  <button
                    type="button"
                    className="pos-qty-btn"
                    onClick={() => updateQty(item.product.id, -1)}
                  >
                    <Minus size={14} />
                  </button>
                  <span
                    style={{ fontSize: "13px", fontWeight: "700", width: "20px", textAlign: "center" }}
                  >
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    className="pos-qty-btn"
                    onClick={() => updateQty(item.product.id, 1)}
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.product.id)}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#ef4444",
                    marginLeft: "12px",
                    cursor: "pointer",
                    padding: "4px",
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="pos-checkout-box">
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#64748b" }}>
            <span>Tạm tính</span>
            <span style={{ fontWeight: "600", color: "#0f172a" }}>{total.toLocaleString()}đ</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#64748b" }}>
            <span>Giảm giá (Loyalty)</span>
            <span style={{ fontWeight: "600", color: "#22c55e" }}>0đ</span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "18px",
              marginTop: "8px",
              paddingTop: "12px",
              borderTop: "1px solid #e2e8f0",
            }}
          >
            <span style={{ fontWeight: "800", color: "#0f172a" }}>Tổng cộng</span>
            <span
              className="font-display-nexus"
              style={{ fontWeight: "900", color: "#14532d", fontSize: "24px" }}
            >
              {total.toLocaleString()}đ
            </span>
          </div>

          <button
            type="button"
            className="pos-btn-pay"
            disabled={cart.length === 0}
            style={{ opacity: cart.length === 0 ? 0.5 : 1 }}
            onClick={() => setShowQR(true)}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <CreditCard size={20} /> Thanh toán
            </div>
            <span
              style={{
                fontSize: "12px",
                background: "rgba(255,255,255,0.2)",
                padding: "4px 8px",
                borderRadius: "4px",
              }}
            >
              F12
            </span>
          </button>
        </div>
      </div>

      {showQR && (
        <div className="pos-modal-overlay" onClick={() => setShowQR(false)}>
          <div className="pos-modal-content animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2
                className="font-display-nexus"
                style={{ fontSize: "24px", fontWeight: "800", color: "#0f172a" }}
              >
                Thanh toán đơn hàng
              </h2>
              <button
                type="button"
                onClick={() => setShowQR(false)}
                style={{
                  background: "#f1f5f9",
                  border: "none",
                  padding: "8px",
                  borderRadius: "50%",
                  cursor: "pointer",
                }}
              >
                <X size={20} color="#64748b" />
              </button>
            </div>

            <div
              style={{
                background: "#f8fafc",
                padding: "24px",
                borderRadius: "16px",
                border: "1px solid #e2e8f0",
                width: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}
            >
              <div
                style={{
                  width: "200px",
                  height: "200px",
                  background: "white",
                  padding: "16px",
                  borderRadius: "16px",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                }}
              >
                <QrCode size={168} color="#0f172a" />
              </div>
              <div style={{ textAlign: "center" }}>
                <span style={{ fontSize: "13px", color: "#64748b", fontWeight: "600" }}>
                  Quét mã QR qua ứng dụng ZaloPay/Ngân hàng
                </span>
                <h3
                  className="font-display-nexus"
                  style={{ fontSize: "28px", fontWeight: "900", color: "#14532d", marginTop: "8px" }}
                >
                  {total.toLocaleString()}đ
                </h3>
              </div>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: "100%", padding: "16px", fontSize: "16px" }}
              onClick={() => {
                setCart([]);
                setShowQR(false);
              }}
            >
              Xác nhận đã thu tiền
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

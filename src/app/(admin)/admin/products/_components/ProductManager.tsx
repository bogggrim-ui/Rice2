"use client";

import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Package, 
  ChevronRight, 
  Search,
  Filter,
  ArrowUpDown,
  Zap,
  ArrowRight,
  Activity,
  MoreVertical,
  LayoutGrid
} from "lucide-react";
import ProductForm from "./ProductForm";
import WholesaleTiersSection from "./WholesaleTiersSection";
import { deleteProductAction } from "@/app/actions/products";
import { getFirstImage } from "@/lib/image-utils";

const EMPTY_TIERS: { minQty: number; price: number }[] = [];

interface ProductManagerProps {
  products: any[];
  categories: any[];
  /** Khi Prisma/DB lỗi — tránh crash toàn trang, hiển thị cảnh báo */
  dataLoadFailed?: boolean;
}

export default function ProductManager({ products, categories, dataLoadFailed }: ProductManagerProps) {
  const [editingProduct, setEditingProduct] = useState<any>(null);

  useEffect(() => {
    if (!editingProduct?.id) return;
    const fresh = products.find((p: any) => p.id === editingProduct.id);
    if (fresh) {
      setEditingProduct((prev: any) => {
        if (!prev || prev.id !== fresh.id) return prev;
        return fresh;
      });
    }
  }, [products, editingProduct?.id]);

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${name}"?`)) {
      const result = await deleteProductAction(id);
      if (result.success) {
        alert("Đã xóa sản phẩm thành công!");
      } else {
        alert("Lỗi khi xóa: " + result.error);
      }
    }
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    // Smooth scroll to form
    const formElement = document.getElementById("product-form");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {dataLoadFailed && (
        <div
          role="alert"
          style={{
            padding: "14px 18px",
            borderRadius: "12px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            fontSize: "14px",
            fontWeight: 600,
            lineHeight: 1.5,
          }}
        >
          Không tải được danh sách sản phẩm / danh mục (thường do <code>DATABASE_URL</code> hoặc{" "}
          <code>DIRECT_URL</code> trên Vercel không đúng, DB pause, firewall, hoặc thiếu{" "}
          <code>?sslmode=require</code> với Postgres cloud). Sửa biến môi trường Production rồi redeploy; xem log
          function trên Vercel để biết chi tiết lỗi Prisma.
        </div>
      )}
      {/* Dynamic Product Form & Info Card Bento */}
      <div className="dashboard-grid">
        <div className="animate-reveal">
          <ProductForm 
            categories={categories} 
            initialData={editingProduct} 
            onCancel={() => setEditingProduct(null)}
          />
          {editingProduct?.id ? (
            <div style={{ marginTop: "24px" }}>
              <WholesaleTiersSection
                productId={editingProduct.id}
                initialTiers={editingProduct.wholesaleTiers ?? EMPTY_TIERS}
              />
            </div>
          ) : null}
        </div>

        <div className="card-premium animate-reveal delay-1" style={{ height: '100%', background: 'var(--color-bg-dark)', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '40px' }}>
          <div className="status-pill premium" style={{ marginBottom: '24px' }}>
             <Activity size={12} style={{ marginRight: '6px' }} />
             Inventory Intelligence
          </div>
          <div style={{ padding: '24px', background: 'rgba(255,255,255,0.05)', borderRadius: '32px', marginBottom: '24px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <Package size={48} color="var(--color-primary)" />
          </div>
          <div>
            <h3 style={{ fontSize: '24px', fontWeight: '900', marginBottom: '12px' }}>Trung tâm <span style={{ color: 'var(--color-primary)' }}>Nông Sản</span></h3>
            <p style={{ opacity: 0.6, fontSize: '15px', lineHeight: '1.6' }}>Quản lý danh mục và thông số kỹ thuật các loại nông sản trong hệ thống AgriSystem Premium.</p>
          </div>
          
          <div className="flex-row gap-4" style={{ marginTop: '40px' }}>
             <div style={{ padding: '16px 24px', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)' }}>
               <div style={{ fontSize: '12px', fontWeight: '800', opacity: 0.5, textTransform: 'uppercase' }}>Active Products</div>
               <div style={{ fontSize: '24px', fontWeight: '900' }}>{products.length}</div>
             </div>
             <div style={{ padding: '16px 24px', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)' }}>
               <div style={{ fontSize: '12px', fontWeight: '800', opacity: 0.5, textTransform: 'uppercase' }}>Categories</div>
               <div style={{ fontSize: '24px', fontWeight: '900' }}>{categories.length}</div>
             </div>
          </div>
        </div>
      </div>

      {/* Product List Table Section */}
      <div className="card-premium animate-reveal delay-2" style={{ padding: '0', overflow: 'hidden', background: 'white' }}>
        <div className="flex-row-responsive" style={{ padding: '32px', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9' }}>
          <div className="flex-row" style={{ gap: '16px', alignItems: 'center' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--color-text-primary)' }}>Kho hàng hệ thống</h3>
            <span className="status-pill premium" style={{ background: '#f8fafc', color: 'var(--color-text-primary)', border: '1px solid #e2e8f0' }}>
              {products.length} <span className="mobile-hide">mặt hàng hiện hữu</span>
            </span>
          </div>
          <div className="flex-row-wrap" style={{ gap: '16px' }}>
            <div className="card-premium" style={{ padding: '10px 20px', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid #e2e8f0', borderRadius: '14px', width: 'auto' }}>
              <Search size={18} className="text-muted" />
              <input 
                placeholder="Tìm kiếm..." 
                className="search-input"
                style={{ width: '140px' }}
              />
            </div>
            <button className="btn-action btn-action-full" style={{ background: 'white', border: '1px solid #e2e8f0', color: 'var(--color-text-primary)', padding: '12px 20px', borderRadius: '16px' }}>
               <Filter size={18} /> 
               <span>Bộ lọc</span>
            </button>
          </div>
        </div>

        <div className="table-responsive-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Sản phẩm & SKU</th>
                <th>Quy cách đóng gói</th>
                <th>Giá niêm yết</th>
                <th>Tồn kho khả dụng</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, idx) => (
                <tr key={p.id} className="animate-reveal" style={{ animationDelay: `${0.05 * idx}s` }}>
                  <td>
                    <div className="flex-row" style={{ gap: '20px' }}>
                      <div className="avatar-square" style={{ width: '56px', height: '56px', background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                        <img
                          src={getFirstImage(p.images)}
                          alt={p.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      </div>
                      <div className="flex-col">
                        <span style={{ fontWeight: '800', color: 'var(--color-text-primary)', fontSize: '16px' }}>{p.name}</span>
                        <div className="flex-row" style={{ gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                          <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--color-text-muted)', letterSpacing: '0.05em' }}>{p.sku}</span>
                          {p.category && (
                            <span className="status-pill premium" style={{ fontSize: '10px', padding: '2px 8px', background: '#f1f5f9', border: 'none' }}>
                              {p.category.name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>{p.weightKg} kg / bao</div>
                  </td>
                  <td>
                    <div className="flex-col">
                      <div style={{ fontSize: '18px', fontWeight: '900', color: 'var(--color-text-primary)' }}>{Number(p.basePrice).toLocaleString()}₫</div>
                      <div className="flex-row" style={{ gap: '4px', alignItems: 'center', color: 'var(--color-primary)', fontSize: '11px', fontWeight: '800', marginTop: '2px' }}>
                        <Zap size={10} fill="currentColor" /> Active Pricing
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="status-pill" style={{ 
                        background: p.stock > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', 
                        color: p.stock > 0 ? 'var(--color-primary)' : 'var(--color-danger)',
                        border: 'none',
                        padding: '10px 16px',
                        borderRadius: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <Package size={16} />
                        <span style={{ fontSize: '16px', fontWeight: '900' }}>{p.stock.toLocaleString()}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flex-row" style={{ gap: '10px', justifyContent: 'flex-end' }}>
                      <button 
                        onClick={() => handleEdit(p)}
                        className="btn-action" 
                        style={{ padding: '10px', background: '#f8fafc', color: 'var(--color-text-primary)', border: '1px solid #e2e8f0', borderRadius: '12px' }}
                        title="Chỉnh sửa"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(p.id, p.name)}
                        className="btn-action" 
                        style={{ padding: '10px', background: '#fff1f2', color: 'var(--color-danger)', border: '1px solid #ffe4e6', borderRadius: '12px' }}
                        title="Xóa sản phẩm"
                      >
                        <Trash2 size={18} />
                      </button>
                      <button className="btn-action" style={{ padding: '10px', background: '#f8fafc', color: 'var(--color-text-primary)', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

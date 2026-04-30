"use client";

import React, { useState } from "react";
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Package, 
  ChevronRight, 
  ImageIcon,
  Search,
  Filter,
  ArrowUpDown
} from "lucide-react";
import ProductForm from "./ProductForm";
import { deleteProductAction } from "@/app/actions/products";

interface ProductManagerProps {
  products: any[];
  categories: any[];
}

export default function ProductManager({ products, categories }: ProductManagerProps) {
  const [editingProduct, setEditingProduct] = useState<any>(null);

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
      {/* Dynamic Product Form */}
      <div className="dashboard-grid">
        <div className="col-8">
          <ProductForm 
            categories={categories} 
            initialData={editingProduct} 
            onCancel={() => setEditingProduct(null)}
          />
        </div>

        <div className="col-4">
          <div className="card-premium" style={{ height: '100%', justifyContent: 'center', background: 'linear-gradient(135deg, #14532d 0%, #064e3b 100%)', color: 'white' }}>
            <div className="flex-col" style={{ gap: '16px', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ padding: '20px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }}>
                <Package size={40} />
              </div>
              <div>
                <h3 style={{ fontSize: '20px', fontWeight: '800' }}>Kho Nông Sản</h3>
                <p style={{ opacity: 0.8, fontSize: '14px' }}>Quản lý danh mục và thông số kỹ thuật các loại nông sản trong hệ thống.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product List Table */}
      <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="flex-row" style={{ padding: '24px', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9' }}>
          <div className="flex-row" style={{ gap: '12px', alignItems: 'center' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>Danh sách sản phẩm</h3>
            <span style={{ padding: '4px 12px', background: '#f1f5f9', borderRadius: '20px', fontSize: '12px', fontWeight: '700', color: '#475569' }}>
              {products.length} mặt hàng
            </span>
          </div>
          <div className="flex-row" style={{ gap: '12px' }}>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input placeholder="Tìm kiếm sản phẩm..." style={{ padding: '10px 12px 10px 36px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '13px', width: '240px', outline: 'none' }} />
            </div>
            <button className="btn-secondary" style={{ padding: '10px 16px' }}><Filter size={16} /> Lọc</button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                <th style={{ textAlign: 'left', padding: '16px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Sản phẩm & SKU</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Quy cách</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Giá niêm yết</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Tồn kho (KG)</th>
                <th style={{ textAlign: 'right', padding: '16px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'all 0.2s' }} className="hover-row">
                  <td style={{ padding: '16px 24px' }}>
                    <div className="flex-row" style={{ gap: '16px' }}>
                      <div style={{ position: 'relative' }}>
                        {p.images && (Array.isArray(p.images) ? p.images[0] : p.images) ? (
                          <img src={Array.isArray(p.images) ? p.images[0] : p.images} style={{ width: '48px', height: '48px', borderRadius: '12px', objectFit: 'cover', background: '#f8fafc', border: '1px solid #e2e8f0' }} alt={p.name} />
                        ) : (
                          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                             <ImageIcon size={20} />
                          </div>
                        )}
                      </div>
                      <div>
                        <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '15px' }}>{p.name}</div>
                        <div className="flex-row" style={{ gap: '8px', alignItems: 'center' }}>
                          <span style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', letterSpacing: '0.5px' }}>{p.sku}</span>
                          {p.category && (
                            <span style={{ fontSize: '10px', background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '4px', fontWeight: '700' }}>
                              {p.category.name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>{p.weightKg} kg</div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <div className="flex-col" style={{ gap: '2px' }}>
                      <div style={{ fontSize: '16px', fontWeight: '900', color: '#0f172a' }}>{Number(p.basePrice).toLocaleString()}₫</div>
                      <div className="flex-row" style={{ gap: '4px', alignItems: 'center', color: '#16a34a', fontSize: '10px', fontWeight: '700' }}>
                        <ArrowUpDown size={10} /> Đang áp dụng
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      gap: '8px',
                      padding: '8px 16px', 
                      borderRadius: '12px', 
                      background: p.stock > 0 ? '#f0fdf4' : '#fef2f2', 
                      color: p.stock > 0 ? '#16a34a' : '#ef4444', 
                      fontSize: '14px', 
                      fontWeight: '800',
                      border: `1px solid ${p.stock > 0 ? '#bcf0da' : '#fee2e2'}`
                    }}>
                      <Package size={14} />
                      {p.stock.toLocaleString()}
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <div className="flex-row" style={{ gap: '8px', justifyContent: 'flex-end' }}>
                      <button 
                        onClick={() => handleEdit(p)}
                        className="btn-icon" 
                        style={{ padding: '8px', background: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                        title="Chỉnh sửa"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(p.id, p.name)}
                        className="btn-icon" 
                        style={{ padding: '8px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fee2e2', borderRadius: '8px' }}
                        title="Xóa sản phẩm"
                      >
                        <Trash2 size={16} />
                      </button>
                      <button className="btn-icon" style={{ padding: '8px', background: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                        <Plus size={16} />
                      </button>
                      <button className="btn-icon" style={{ padding: '8px', background: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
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
    </div>
  );
}

"use client";

import { 
  Package, 
  ArrowUpRight,
  Search,
  Filter
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface InventoryTableProps {
  products: any[];
}

export function InventoryTable({ products }: InventoryTableProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
      
      {/* Table Filters/Search */}
      <div style={{ padding: '24px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
         <div style={{ position: 'relative', width: '320px' }}>
            <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input 
              placeholder="Tìm kiếm sản phẩm, SKU..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '14px 14px 14px 48px', borderRadius: '14px', border: '1px solid #e2e8f0', background: 'white', fontSize: '14px', fontWeight: '500', outline: 'none' }}
            />
         </div>
         
         <div className="flex-row" style={{ gap: '16px' }}>
            <div className="flex-row" style={{ gap: '8px', alignItems: 'center' }}>
               <Filter size={16} style={{ color: '#64748b' }} />
               <span style={{ fontSize: '12px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>Bộ lọc:</span>
            </div>
            <select style={{ padding: '10px 16px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '13px', fontWeight: '700', color: '#0f172a', background: 'white' }}>
               <option>Tất cả danh mục</option>
            </select>
            <select style={{ padding: '10px 16px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '13px', fontWeight: '700', color: '#0f172a', background: 'white' }}>
               <option>Tất cả trạng thái</option>
            </select>
         </div>
      </div>

      {/* The Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
              <th style={{ padding: '20px 24px', fontSize: '10px', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Sản phẩm / SKU</th>
              <th style={{ padding: '20px 24px', fontSize: '10px', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Phân loại</th>
              <th style={{ padding: '20px 24px', fontSize: '10px', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Tồn kho</th>
              <th style={{ padding: '20px 24px', fontSize: '10px', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Giá trị vốn</th>
              <th style={{ padding: '20px 24px', fontSize: '10px', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Trạng thái</th>
              <th style={{ padding: '20px 24px', fontSize: '10px', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((p) => (
              <tr key={p.id} className="hover-row" style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}>
                <td style={{ padding: '20px 24px' }}>
                  <div className="flex-row" style={{ gap: '16px', alignItems: 'center' }}>
                     <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                        <Package size={24} style={{ color: '#94a3b8' }} />
                     </div>
                     <div className="flex-col" style={{ gap: '4px' }}>
                        <span style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>{p.name}</span>
                        <span style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', fontFamily: 'monospace' }}>{p.sku}</span>
                     </div>
                  </div>
                </td>
                <td style={{ padding: '20px 24px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: '#475569' }}>Nông sản sạch</span>
                </td>
                <td style={{ padding: '20px 24px' }}>
                  <div className="flex-col" style={{ gap: '4px' }}>
                     <span style={{ fontSize: '15px', fontWeight: '900', color: p.stock < 50 ? '#e11d48' : '#0f172a' }}>
                        {p.stock.toLocaleString()} <small style={{ fontWeight: '600', color: '#94a3b8' }}>kg</small>
                     </span>
                     <div style={{ width: '100px', height: '4px', background: '#f1f5f9', borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{ width: `${Math.min((p.stock / 1000) * 100, 100)}%`, height: '100%', background: p.stock < 50 ? '#e11d48' : '#14532d' }} />
                     </div>
                  </div>
                </td>
                <td style={{ padding: '20px 24px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>
                     {(Number(p.basePrice) * 0.8).toLocaleString()}₫
                  </span>
                </td>
                <td style={{ padding: '20px 24px' }}>
                  <StockBadge stock={p.stock} />
                </td>
                <td style={{ padding: '20px 24px' }}>
                  <Link 
                    href={`/admin/inventory/product/${p.id}`} 
                    style={{ padding: '8px 16px', borderRadius: '8px', background: '#f1f5f9', color: '#475569', fontSize: '11px', fontWeight: '900', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    CHI TIẾT <ArrowUpRight size={14} />
                  </Link>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: '60px', textAlign: 'center', color: '#94a3b8', fontSize: '14px', fontWeight: '600' }}>
                   KHÔNG TÌM THẤY SẢN PHẨM PHÙ HỢP
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <style jsx>{`
        .hover-row:hover {
          background: #f8fafc;
        }
      `}</style>
    </div>
  );
}

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return (
    <span style={{ padding: '4px 10px', borderRadius: '6px', background: '#fff1f2', color: '#e11d48', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }}>HẾT HÀNG</span>
  );
  if (stock < 50) return (
    <span style={{ padding: '4px 10px', borderRadius: '6px', background: '#fffbeb', color: '#d97706', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }}>SẮP HẾT</span>
  );
  return (
    <span style={{ padding: '4px 10px', borderRadius: '6px', background: '#f0fdf4', color: '#14532d', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }}>SẴN SÀNG</span>
  );
}

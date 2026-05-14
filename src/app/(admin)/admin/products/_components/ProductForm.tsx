"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Package, Zap } from "lucide-react";
import { upsertProductAction } from "@/app/actions/products";
import { getFirstImage } from "@/lib/image-utils";

function firstStoredImage(images: unknown): string {
  return getFirstImage(images, "");
}

interface Category {
  id: string;
  name: string;
}

interface ProductFormProps {
  categories: Category[];
  initialData?: any;
  onCancel?: () => void;
}

export default function ProductForm({ categories, initialData, onCancel }: ProductFormProps) {
  const router = useRouter();
  const [id, setId] = useState(initialData?.id || "");
  const [name, setName] = useState(initialData?.name || "");
  const [sku, setSku] = useState(initialData?.sku || "");
  const [isAutoSku, setIsAutoSku] = useState(!initialData?.sku);
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || "");
  const [weightKg, setWeightKg] = useState(initialData?.weightKg || "");
  const [price, setPrice] = useState(initialData?.basePrice || "");
  const [moq, setMoq] = useState(initialData?.moq != null ? String(initialData.moq) : "1");
  const [imageUrl, setImageUrl] = useState(firstStoredImage(initialData?.images));

  useEffect(() => {
    if (initialData) {
      setId(initialData.id);
      setName(initialData.name);
      setSku(initialData.sku);
      setCategoryId(initialData.categoryId || "");
      setWeightKg(initialData.weightKg);
      setPrice(initialData.basePrice);
      setMoq(initialData.moq != null ? String(initialData.moq) : "1");
      setImageUrl(firstStoredImage(initialData.images));
      setIsAutoSku(false);
    }
  }, [initialData]);

  // Helper to remove Vietnamese accents and format for SKU
  const generateSKU = (str: string) => {
    return str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toUpperCase()
      .replace(/[^A-Z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  };

  useEffect(() => {
    if (isAutoSku && name) {
      setSku(generateSKU(name));
    }
  }, [name, isAutoSku]);

  const handleAction = async (formData: FormData) => {
    const result = await upsertProductAction(formData);
    if (result.success) {
      alert("Khởi tạo sản phẩm thành công!");
      router.refresh();
    } else if (result.error) {
      alert("Lỗi: " + result.error);
    }
  };

  return (
    <div className="card-premium" id="product-form" style={{ border: initialData ? '2px solid #14532d' : '2px dashed #e2e8f0', background: initialData ? '#f8fafc' : 'transparent', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a', letterSpacing: '-0.5px' }}>
            {initialData ? 'Cập Nhật Sản Phẩm' : 'Thêm Nông Sản Mới'}
          </h2>
          <p style={{ color: '#64748b', fontWeight: '500' }}>
            {initialData ? `Đang chỉnh sửa: ${initialData.name}` : 'Thiết lập thông số kỹ thuật cho sản phẩm mới trong hệ thống.'}
          </p>
        </div>
        {initialData && (
          <button 
            type="button" 
            onClick={onCancel}
            style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'white', color: '#64748b', fontWeight: '700', cursor: 'pointer' }}
          >
            Hủy bỏ
          </button>
        )}
      </div>
      
      <form action={handleAction} className="flex-col" style={{ gap: '24px' }}>
        <input type="hidden" name="id" value={id} />
        <div className="stat-grid-3" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
          <div className="flex-col" style={{ gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginLeft: '4px' }}>Tên sản phẩm</label>
            <input 
              name="name" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Gạo ST25 Thượng Hạng" 
              style={{ width: '100%', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none' }} 
              required 
            />
          </div>
          <div className="flex-col" style={{ gap: '8px' }}>
            <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginLeft: '4px' }}>Mã SKU</label>
              <button 
                type="button" 
                onClick={() => setIsAutoSku(!isAutoSku)}
                style={{ fontSize: '10px', color: isAutoSku ? '#16a34a' : '#64748b', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Zap size={10} /> {isAutoSku ? 'Tự động' : 'Thủ công'}
              </button>
            </div>
            <input 
              name="sku" 
              value={sku}
              onChange={(e) => {
                setSku(e.target.value);
                setIsAutoSku(false);
              }}
              placeholder="ST25-PREMIUM-5KG" 
              style={{ width: '100%', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none', background: isAutoSku ? '#f8fafc' : 'white' }} 
              required 
            />
          </div>
        </div>

        <div className="stat-grid-3" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
          <div className="flex-col" style={{ gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginLeft: '4px' }}>Danh mục sản phẩm</label>
            <select 
              name="categoryId" 
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              style={{ width: '100%', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none', background: 'white' }}
              required
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="flex-col" style={{ gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginLeft: '4px' }}>Khối lượng (KG)</label>
            <input 
              name="weightKg" 
              type="number" 
              step="0.1" 
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="5" 
              style={{ width: '100%', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none' }} 
              required 
            />
          </div>
          <div className="flex-col" style={{ gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginLeft: '4px' }}>Giá niêm yết (₫)</label>
            <input 
              name="price" 
              type="number" 
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="350000" 
              style={{ width: '100%', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '16px', fontWeight: '900', color: '#14532d', outline: 'none' }} 
              required 
            />
          </div>
        </div>

        <div className="flex-col" style={{ gap: '8px', maxWidth: '220px' }}>
          <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginLeft: '4px' }}>MOQ (tối thiểu / đơn vị)</label>
          <input
            name="moq"
            type="number"
            min={1}
            step={1}
            value={moq}
            onChange={(e) => setMoq(e.target.value)}
            placeholder="1"
            style={{ width: '100%', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none' }}
            required
          />
        </div>
        
        <div className="flex-col" style={{ gap: '8px' }}>
          <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginLeft: '4px' }}>Ảnh sản phẩm (URL)</label>
          <input 
            name="imageUrl" 
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..." 
            style={{ width: '100%', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none' }} 
          />
        </div>

        <button type="submit" className="btn-primary" style={{ padding: '18px', width: 'fit-content', alignSelf: 'flex-start', minWidth: '240px' }}>
          {initialData ? <Zap size={20} /> : <Plus size={20} />}
          {initialData ? 'Lưu Thay Đổi' : 'Khởi Tạo Sản Phẩm'}
        </button>
      </form>
    </div>
  );
}

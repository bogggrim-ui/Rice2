"use client";

import { useState } from "react";
import { X, TrendingUp, CreditCard, ShieldCheck } from "lucide-react";
import { updateAgencyCreditLimit } from "@/app/actions/admin";
import { userFacingErrorFromUnknown } from "@/lib/user-facing-error";

interface AdjustCreditModalProps {
  isOpen: boolean;
  onClose: () => void;
  agency: {
    id: string;
    name: string;
    creditLimit: number;
  } | null;
}

export function AdjustCreditModal({ isOpen, onClose, agency }: AdjustCreditModalProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !agency) return null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const newLimit = Number(formData.get("creditLimit"));

    if (!agency) return;

    try {
      const res = await updateAgencyCreditLimit(agency.id, newLimit);
      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          onClose();
        }, 1500);
      }
    } catch (err: unknown) {
      setError(userFacingErrorFromUnknown(err, "Không thể cập nhật hạn mức. Vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-modal)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div 
        style={{ position: 'absolute', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)' }}
        onClick={onClose}
      />
      
      <div className="card-premium" style={{ 
        position: 'relative', width: '100%', maxWidth: '400px', padding: '0',
        maxHeight: '90vh', overflowY: 'auto', overflowX: 'hidden', animation: 'scaleUp 0.3s ease-out' 
      }}>
        <div style={{ padding: '24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
          <div className="justify-between">
            <div className="flex-row" style={{ gap: '12px' }}>
              <TrendingUp size={20} className="text-accent" />
              <h3 style={{ fontSize: '16px', fontWeight: '900', color: '#0f172a' }}>Điều Chỉnh Hạn Mức</h3>
            </div>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>
        </div>

        <div style={{ padding: '32px' }}>
          {success ? (
            <div className="flex-col" style={{ gap: '16px', textAlign: 'center', alignItems: 'center' }}>
              <div style={{ width: '48px', height: '48px', background: '#f0fdf4', color: '#16a34a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldCheck size={24} />
              </div>
              <p style={{ fontWeight: '800', color: '#14532d' }}>Đã cập nhật hạn mức!</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex-col" style={{ gap: '20px' }}>
              <div className="flex-col" style={{ gap: '4px' }}>
                <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Đại lý</label>
                <p style={{ fontWeight: '900', color: '#0f172a' }}>{agency.name}</p>
              </div>

              <div className="flex-col" style={{ gap: '8px' }}>
                <label style={{ fontSize: '11px', fontWeight: '800', color: '#64748b' }}>Hạn mức tín dụng mới (₫)</label>
                <div className="search-container" style={{ padding: '0 16px' }}>
                   <CreditCard size={18} color="#94a3b8" />
                   <input 
                     name="creditLimit" 
                     required 
                     type="number" 
                     defaultValue={agency.creditLimit} 
                     className="search-input" 
                     autoFocus
                   />
                </div>
              </div>

              {error && <p style={{ color: '#ef4444', fontSize: '12px', fontWeight: '600' }}>{error}</p>}

              <button 
                type="submit" 
                disabled={loading}
                className="btn-primary" 
                style={{ width: '100%', height: '44px' }}
              >
                {loading ? "Đang lưu..." : "Xác nhận thay đổi"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

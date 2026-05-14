"use client";

import { useState } from "react";
import { Wallet, Info, AlertTriangle, Loader2 } from "lucide-react";
import { requestPayoutAction } from "@/app/actions/payouts";
import { userFacingErrorFromUnknown } from "@/lib/user-facing-error";

interface PayoutWidgetProps {
  balance: number;
  kycStatus: string;
  hasBankInfo: boolean;
}

export function PayoutWidget({ balance, kycStatus, hasBankInfo }: PayoutWidgetProps) {
  const [amount, setAmount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const MIN_THRESHOLD = 500000;
  const TAX_THRESHOLD = 2000000;
  const TAX_RATE = 0.1;

  const estimatedTax = amount >= TAX_THRESHOLD ? Math.round(amount * TAX_RATE) : 0;
  const netAmount = amount - estimatedTax;

  async function handleRequest() {
    if (amount < MIN_THRESHOLD) {
      setError(`Số tiền tối thiểu là ${MIN_THRESHOLD.toLocaleString()}đ`);
      return;
    }
    if (amount > balance) {
      setError("Số dư không đủ");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await requestPayoutAction(amount);
      setSuccess(true);
    } catch (err: unknown) {
      setError(userFacingErrorFromUnknown(err, "Không thể gửi yêu cầu rút tiền. Vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="payout-card" style={{ textAlign: 'center', background: '#14532d' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
          <CheckCircle size={24} color="white" />
        </div>
        <div className="flex-col" style={{ gap: '8px' }}>
          <h4 className="font-display-nexus" style={{ fontSize: '18px', fontWeight: '900' }}>Yêu cầu đã gửi!</h4>
          <p style={{ fontSize: '12px', opacity: 0.8, lineHeight: '1.5' }}>
            Số tiền {amount.toLocaleString()}đ đã được gửi đi chờ Admin phê duyệt.
          </p>
        </div>
        <button onClick={() => setSuccess(false)} style={{ background: 'white', color: '#14532d', border: 'none', padding: '10px', borderRadius: '10px', fontSize: '11px', fontWeight: '800', cursor: 'pointer' }}>
          GỬI YÊU CẦU MỚI
        </button>
      </div>
    );
  }

  return (
    <div className="payout-card shadow-xl">
      <div className="justify-between" style={{ marginBottom: '8px' }}>
        <h3 className="flex-row font-display-nexus" style={{ fontSize: '16px', fontWeight: '900', gap: '8px' }}>
          <Wallet size={20} className="text-accent" style={{ color: '#60a5fa' }} />
          Rút tiền
        </h3>
        <span style={{ fontSize: '10px', fontWeight: '800', opacity: 0.5, letterSpacing: '0.5px' }}>MIN: 500K</span>
      </div>

      <div className="flex-col" style={{ gap: '20px' }}>
        <div className="payout-input-wrapper">
          <input 
            type="number" 
            placeholder="0"
            value={amount || ""}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="payout-input font-display-nexus"
          />
          <span className="payout-currency font-display-nexus">VND</span>
        </div>

        {amount > 0 && (
          <div className="payout-tax-info">
            <div className="payout-tax-row">
              <span style={{ opacity: 0.6 }}>Thuế TNCN (10%):</span>
              <span style={{ color: estimatedTax > 0 ? '#f87171' : 'inherit', fontWeight: '700' }}>
                -{estimatedTax.toLocaleString()}₫
              </span>
            </div>
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '4px 0' }} />
            <div className="payout-tax-row" style={{ fontSize: '13px', fontWeight: '900' }}>
              <span>Thực nhận ước tính:</span>
              <span style={{ color: '#60a5fa' }}>{netAmount.toLocaleString()}₫</span>
            </div>
          </div>
        )}

        {kycStatus !== "VERIFIED" && (
          <div className="payout-alert">
            <AlertTriangle size={14} style={{ flexShrink: 0 }} />
            <p>Bạn cần hoàn tất xác thực KYC (CCCD) để thực hiện rút tiền.</p>
          </div>
        )}

        {!hasBankInfo && (
          <div className="payout-alert" style={{ background: 'rgba(59, 130, 246, 0.1)', borderColor: 'rgba(59, 130, 246, 0.2)', color: '#93c5fd' }}>
            <Info size={14} style={{ flexShrink: 0 }} />
            <p>Vui lòng cập nhật thông tin Ngân hàng chính xác để nhận tiền.</p>
          </div>
        )}

        {error && <p style={{ color: '#f87171', fontSize: '11px', textAlign: 'center', fontWeight: '700' }}>{error}</p>}

        <button 
          onClick={handleRequest}
          disabled={loading || kycStatus !== "VERIFIED" || !hasBankInfo || amount < MIN_THRESHOLD}
          className="btn-primary"
          style={{ 
            width: '100%', 
            background: '#3b82f6', 
            borderRadius: '16px', 
            padding: '18px', 
            fontSize: '14px', 
            opacity: (loading || kycStatus !== "VERIFIED" || !hasBankInfo || amount < MIN_THRESHOLD) ? 0.3 : 1 
          }}
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : "XÁC NHẬN RÚT TIỀN"}
        </button>
      </div>
    </div>
  );
}

function CheckCircle({ size, color }: any) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

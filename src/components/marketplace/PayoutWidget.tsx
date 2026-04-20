"use client";

import { useState } from "react";
import { Wallet, Info, AlertTriangle, Loader2 } from "lucide-react";
import { requestPayoutAction } from "@/app/actions/payouts";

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
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="bg-slate-900 text-white p-6 rounded-3xl text-center space-y-4">
        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto">
          <Wallet size={20} />
        </div>
        <h4 className="font-bold">Yêu cầu đã gửi!</h4>
        <p className="text-xs text-slate-400">Số tiền {amount.toLocaleString()}đ đã được gửi đi chờ Admin phê duyệt.</p>
        <button onClick={() => setSuccess(false)} className="text-xs font-bold text-blue-400">Gửi yêu cầu khác</button>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 text-white p-6 rounded-3xl space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="font-bold flex items-center gap-2">
          <Wallet className="text-blue-500" size={18} />
          Rút tiền
        </h3>
        <span className="text-[10px] bg-slate-800 px-2 py-1 rounded-md text-slate-400 font-bold">Min: 500k</span>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <input 
            type="number" 
            placeholder="0"
            value={amount || ""}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full bg-slate-800 border-none p-4 rounded-2xl text-2xl font-black focus:ring-2 ring-blue-500 outline-none"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">VND</span>
        </div>

        {amount > 0 && (
          <div className="bg-slate-800/50 p-4 rounded-2xl space-y-2">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-400">Khấu trừ Thuế TNCN (10%):</span>
              <span className={estimatedTax > 0 ? "text-red-400 font-bold" : "text-slate-500"}>
                -{estimatedTax.toLocaleString()}đ
              </span>
            </div>
            <div className="flex justify-between text-sm font-bold pt-2 border-t border-slate-700">
              <span>Thực nhận ước tính:</span>
              <span className="text-blue-400">{netAmount.toLocaleString()}đ</span>
            </div>
          </div>
        )}

        {kycStatus !== "VERIFIED" && (
          <div className="flex items-start gap-2 p-3 bg-red-900/20 border border-red-900/30 rounded-xl text-[11px] text-red-200">
            <AlertTriangle className="shrink-0" size={14} />
            <p>Bạn cần hoàn tất xác thực KYC (CCCD) để thực hiện rút tiền.</p>
          </div>
        )}

        {!hasBankInfo && (
          <div className="flex items-start gap-2 p-3 bg-red-900/20 border border-red-900/30 rounded-xl text-[11px] text-red-200">
            <Info className="shrink-0" size={14} />
            <p>Vui lòng cập nhật thông tin Ngân hàng chính xác để nhận tiền.</p>
          </div>
        )}

        {error && <p className="text-red-500 text-xs text-center font-bold">{error}</p>}

        <button 
          onClick={handleRequest}
          disabled={loading || kycStatus !== "VERIFIED" || !hasBankInfo || amount < MIN_THRESHOLD}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-black py-4 rounded-2xl transition-all flex justify-center items-center gap-2"
        >
          {loading ? <Loader2 className="animate-spin" size={16} /> : "Xác nhận rút tiền"}
        </button>
      </div>
    </div>
  );
}

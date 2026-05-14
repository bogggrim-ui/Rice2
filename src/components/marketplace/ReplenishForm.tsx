"use client";

import { useState } from "react";
import { Plus, Minus, Loader2, Check } from "lucide-react";
import { replenishStockAction } from "@/app/actions/replenish";
import { userFacingErrorFromUnknown } from "@/lib/user-facing-error";

interface ReplenishFormProps {
  productId: string;
  availableCredit: number;
  pricePerUnit: number;
}

export function ReplenishForm({ productId, availableCredit, pricePerUnit }: ReplenishFormProps) {
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const totalCost = quantity * pricePerUnit;
  const isOverLimit = totalCost > availableCredit;

  async function handleOrder() {
    setLoading(true);
    setError("");
    try {
      await replenishStockAction(productId, quantity);
      setSuccess(true);
    } catch (err: unknown) {
      setError(userFacingErrorFromUnknown(err, "Không thể nhập hàng. Vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="bg-green-500 text-white p-4 rounded-xl flex items-center justify-center gap-2 animate-in fade-in zoom-in duration-300">
        <Check size={16} />
        <span className="text-xs font-bold uppercase">Nhập hàng thành công!</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 p-2 rounded-2xl">
        <button 
          onClick={() => setQuantity(Math.max(1, quantity - 1))}
          className="w-10 h-10 flex items-center justify-center bg-white dark:bg-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <Minus size={14} />
        </button>
        <span className="font-black text-lg">{quantity} bao</span>
        <button 
          onClick={() => setQuantity(quantity + 1)}
          className="w-10 h-10 flex items-center justify-center bg-white dark:bg-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <Plus size={14} />
        </button>
      </div>

      {error && <p className="text-[10px] text-red-500 font-bold text-center">{error}</p>}
      
      <button 
        onClick={handleOrder}
        disabled={loading || isOverLimit}
        className={`w-full py-4 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2
          ${isOverLimit ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-slate-900 text-white hover:bg-black active:scale-95'}
        `}
      >
        {loading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          isOverLimit ? `Vượt hạn mức (+${(totalCost - availableCredit).toLocaleString()}đ)` : `Xác nhận: ${totalCost.toLocaleString()}đ`
        )}
      </button>
    </div>
  );
}

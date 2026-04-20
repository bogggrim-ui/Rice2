"use client";

import { useState } from "react";
import { Camera, Upload, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { submitKycAction } from "@/app/actions/kyc";

export function KycSubmission({ currentStatus }: { currentStatus: string }) {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(currentStatus === "PENDING");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    
    // Simulate photo URLs for this version
    formData.append("kycFrontUrl", "https://cdn.example.com/kyc/front.jpg");
    formData.append("kycBackUrl", "https://cdn.example.com/kyc/back.jpg");

    try {
      await submitKycAction(formData);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (currentStatus === "VERIFIED") {
    return (
      <div className="bg-green-50 dark:bg-green-900/10 p-6 rounded-2xl border border-green-100 dark:border-green-900/30 flex items-center gap-4">
        <CheckCircle className="text-green-500" />
        <div>
          <h4 className="text-sm font-bold text-green-800 dark:text-green-300">Đã xác thực danh tính</h4>
          <p className="text-xs text-green-600 dark:text-green-400 opacity-80">Tài khoản của bạn đã đủ điều kiện rút tiền.</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-2xl border border-blue-100 dark:border-blue-900/30">
        <h4 className="text-sm font-bold text-blue-800 dark:text-blue-300 mb-1">Đang chờ duyệt KYC</h4>
        <p className="text-xs text-blue-600 dark:text-blue-400 opacity-80">Thông tin của bạn đang được hệ thống kiểm tra. Quá trình này thường mất 24h.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
      <h3 className="text-sm font-bold mb-4 uppercase tracking-tighter opacity-60">Xác thực KYC (CCCD)</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase">Số CCCD / CMND</label>
          <input 
            type="text" 
            name="kycIdNumber" 
            required 
            placeholder="Ví dụ: 031xxxxxxxx"
            className="w-full mt-1 p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="relative group cursor-pointer border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center hover:bg-white dark:hover:bg-slate-800 transition-all">
            <Camera className="text-slate-400 group-hover:text-blue-500 mb-2" size={20} />
            <span className="text-[10px] font-bold text-slate-500">Mặt trước</span>
          </div>
          <div className="relative group cursor-pointer border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center hover:bg-white dark:hover:bg-slate-800 transition-all">
            <Upload className="text-slate-400 group-hover:text-blue-500 mb-2" size={20} />
            <span className="text-[10px] font-bold text-slate-500">Mặt sau</span>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-500 text-xs">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl text-xs hover:bg-blue-700 transition-all disabled:opacity-50 flex justify-center items-center gap-2"
        >
          {loading ? <Loader2 className="animate-spin" size={14} /> : "Gửi yêu cầu xác thực"}
        </button>
      </form>
    </div>
  );
}

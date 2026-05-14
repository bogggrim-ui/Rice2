"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminOfferQuotationAction } from "@/app/actions/b2b";
import { userFacingErrorFromUnknown } from "@/lib/user-facing-error";

export default function QuotationOfferForm({ quotationId }: { quotationId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("quotationId", quotationId);
    setPending(true);
    try {
      await adminOfferQuotationAction(fd);
      form.reset();
      router.refresh();
    } catch (err) {
      alert(userFacingErrorFromUnknown(err, "Gửi báo giá thất bại. Vui lòng thử lại."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 w-full">
      <div>
        <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">
          Giá báo (VNĐ / đơn vị sản phẩm)
        </label>
        <input
          name="responsePrice"
          type="number"
          min={1}
          step={1}
          required
          placeholder="Ví dụ: 18500"
          className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm font-bold"
        />
      </div>
      <div>
        <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">
          Ghi chú admin (tuỳ chọn)
        </label>
        <textarea
          name="adminNotes"
          rows={2}
          placeholder="Điều kiện giao hàng, VAT…"
          className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm resize-none"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold transition-all"
      >
        {pending ? "Đang gửi…" : "Gửi báo giá (OFFERED)"}
      </button>
    </form>
  );
}

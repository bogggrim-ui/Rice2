import { prisma } from "@/infrastructure/database/client";
import { QuotationStatus } from "@prisma/client";
import { updateQuotationStatus } from "@/app/actions/b2b";
import Link from "next/link";
import { getFirstImage } from "@/lib/image-utils";
import QuotationOfferForm from "./_components/QuotationOfferForm";


export default async function AdminQuotationsPage() {
  const quotations = await prisma.quotationRequest.findMany({
    include: {
      user: true,
      product: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const getStatusColor = (status: QuotationStatus) => {
    switch (status) {
      case "PENDING": return "bg-amber-500/20 text-amber-500 border-amber-500/20";
      case "REVIEWING": return "bg-blue-500/20 text-blue-500 border-blue-500/20";
      case "OFFERED": return "bg-indigo-500/20 text-indigo-500 border-indigo-500/20";
      case "ACCEPTED": return "bg-emerald-500/20 text-emerald-500 border-emerald-500/20";
      case "REJECTED": return "bg-rose-500/20 text-rose-500 border-rose-500/20";
      default: return "bg-slate-500/20 text-slate-500 border-slate-500/20";
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-100">Báo giá & RFQ</h1>
          <p className="text-slate-400">Quản lý các yêu cầu báo giá sỉ từ đối tác B2B</p>
        </div>
      </div>

      <div className="grid gap-6">
        {quotations.map((q) => (
          <div key={q.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all">
            <div className="p-6 flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-black border ${getStatusColor(q.status)}`}>
                    {q.status}
                  </span>
                  <span className="text-slate-500 text-sm">#{q.id.slice(-8).toUpperCase()}</span>
                  <span className="text-slate-500 text-sm">• {q.createdAt.toLocaleDateString('vi-VN')}</span>
                </div>

                <div className="flex gap-4 mb-6">
                  <div className="w-16 h-16 rounded-xl bg-slate-800 overflow-hidden flex-shrink-0">
                    <img src={getFirstImage(q.product.images)} alt="" className="w-100 h-100 object-cover" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-200">{q.product.name}</h3>
                    <p className="text-slate-400 text-sm">Số lượng: <span className="text-slate-200 font-bold">{q.quantity} {q.product.unit}</span></p>
                    <p className="text-slate-400 text-sm">Giá mong muốn: <span className="text-emerald-400 font-bold">{q.targetPrice ? `${Number(q.targetPrice).toLocaleString()}đ` : "Thỏa thuận"}</span></p>
                    {(q.status === "OFFERED" || q.status === "ACCEPTED") && q.responsePrice != null && (
                      <p className="text-slate-400 text-sm mt-1">
                        Giá admin báo:{" "}
                        <span className="text-indigo-300 font-bold">{Number(q.responsePrice).toLocaleString()}đ</span>
                      </p>
                    )}
                    {q.adminNotes && (
                      <p className="text-slate-500 text-xs mt-1">Ghi chú: {q.adminNotes}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800">
                    <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Khách hàng</label>
                    <p className="text-slate-200 font-bold">{q.user.name || q.user.email}</p>
                    <p className="text-slate-400 text-xs">{q.user.phone}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800">
                    <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Địa chỉ giao hàng</label>
                    <p className="text-slate-200 line-clamp-2">{q.shippingAddress || "Chưa cung cấp"}</p>
                  </div>
                </div>
              </div>

              <div className="w-full md:w-72 flex flex-col gap-3 justify-center border-t md:border-t-0 md:border-l border-slate-800 pt-6 md:pt-0 md:pl-6">
                {q.status === 'PENDING' && (
                  <form action={async () => {
                    "use server";
                    await updateQuotationStatus(q.id, 'REVIEWING');
                  }}>
                    <button className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all">
                      Tiếp nhận xử lý
                    </button>
                  </form>
                )}
                
                {q.status === 'REVIEWING' && (
                  <>
                    <QuotationOfferForm quotationId={q.id} />
                    <form action={async () => {
                      "use server";
                      await updateQuotationStatus(q.id, 'REJECTED', undefined, "Không đủ hàng trong kho");
                    }}>
                      <button type="submit" className="w-full py-3 rounded-xl bg-slate-800 hover:bg-rose-900/40 hover:text-rose-400 text-slate-400 font-bold transition-all">
                        Từ chối
                      </button>
                    </form>
                  </>
                )}

                <Link href={`/marketplace/${q.product.slug}`} className="text-center text-sm text-slate-500 hover:text-slate-300 font-bold transition-all">
                  Xem sản phẩm trên marketplace →
                </Link>
              </div>
            </div>
            
            {q.notes && (
              <div className="px-6 py-4 bg-slate-950/30 border-t border-slate-800">
                <p className="text-slate-400 text-sm italic">" {q.notes} "</p>
              </div>
            )}
          </div>
        ))}

        {quotations.length === 0 && (
          <div className="text-center py-20 bg-slate-900/20 border border-dashed border-slate-800 rounded-3xl">
            <div className="text-5xl mb-4 text-slate-700">📋</div>
            <h3 className="text-xl font-bold text-slate-500">Chưa có yêu cầu báo giá nào</h3>
            <p className="text-slate-600">Các yêu cầu RFQ từ khách hàng sẽ xuất hiện ở đây.</p>
          </div>
        )}
      </div>
    </div>
  );
}

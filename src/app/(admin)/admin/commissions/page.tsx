import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import "../../admin.css";

export default async function AdminCommissionsPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const commissions = await prisma.commission.findMany({
    include: {
      user: true,
      order: { include: { user: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="admin-container">
      <div className="flex flex-col gap-2 mb-8">
        <h1>Quản lý Hoa hồng</h1>
        <p className="text-slate-500">Theo dõi các khoản chi trả hoa hồng đa tầng trong mạng lưới</p>
      </div>

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ngày</th>
              <th>Người nhận</th>
              <th>Cấp độ</th>
              <th>Từ đơn hàng</th>
              <th>Số tiền</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {commissions.map(c => (
              <tr key={c.id}>
                <td className="text-xs opacity-60 font-mono">{c.createdAt.toLocaleDateString("vi-VN")}</td>
                <td>
                  <div className="flex flex-col">
                    <span className="font-bold text-sm">{c.user.name}</span>
                    <small className="text-[10px] opacity-60">{c.user.email}</small>
                  </div>
                </td>
                <td>
                  <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded text-[10px] font-black uppercase">
                    F{c.level}
                  </span>
                </td>
                <td>
                  <div className="flex flex-col">
                    <span className="text-sm font-mono opacity-80">#{c.order.orderNumber}</span>
                    <small className="text-[10px] opacity-60">Khách: {c.order.user.name}</small>
                  </div>
                </td>
                <td className="font-black text-amber-500">{Number(c.amount).toLocaleString()}đ</td>
                <td>
                  <span className={`status-pill ${c.status === 'PENDING' ? 'warning' : 'success'}`}>
                    {c.status === "PENDING" ? "Chờ duyệt" : "Đã cộng ví"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

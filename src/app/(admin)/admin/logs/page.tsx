import { prisma } from "@/infrastructure/database/client";
import { AlertTriangle, Shield, Info, HardDrive } from "lucide-react";

export default async function AdminLogsPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100
  });

  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="text-blue-600" />
            Nhật ký Hệ thống (Audit Logs)
          </h1>
          <p className="text-slate-500 mt-1">Lịch sử các thao tác bảo mật và biến động tài chính.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-slate-500">
           <HardDrive size={12} />
           LOG_STREAM: LIVE
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Thời gian</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Tác giả</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Hành động</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Đối tượng</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Chi tiết / Metadata</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="p-4 text-xs text-slate-400 font-mono">
                  {log.createdAt.toLocaleString("vi-VN")}
                </td>
                <td className="p-4">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${log.userId === "SYSTEM" ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-600"}`}>
                    {log.userId === "SYSTEM" ? "⚙️ SYSTEM" : "👤 ADMIN"}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    {getActionIcon(log.action)}
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{log.action}</span>
                  </div>
                </td>
                <td className="p-4 text-xs text-slate-500">
                  {log.entityType} <span className="opacity-50">#{log.entityId.slice(-6)}</span>
                </td>
                <td className="p-4">
                   <div className="max-w-xs overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-slate-400 font-mono italic">
                      {JSON.stringify(log.metadata)}
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function getActionIcon(action: string) {
  if (action.includes("FRAUD") || action.includes("CLAWBACK")) {
    return <AlertTriangle size={14} className="text-red-500" />;
  }
  if (action.includes("PAYOUT") || action.includes("COMMISSION")) {
    return <Info size={14} className="text-blue-500" />;
  }
  return <Info size={14} className="text-slate-400" />;
}

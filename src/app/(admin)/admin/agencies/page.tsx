import { CreditService } from "@/application/use-cases/CreditService";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { AgencyManagementClient } from "@/components/admin/AgencyManagementClient";

const creditService = new CreditService();

export default async function AdminAgenciesPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const agencies = await creditService.getAgenciesDebtOverview();

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      
      <AgencyManagementClient agencies={agencies as any} />

      {/* Protocol Alert */}
      <div className="card-premium" style={{ borderLeft: '4px solid #f59e0b', background: '#fffbeb', display: 'flex', alignItems: 'flex-start', gap: '24px' }}>
         <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#d97706', flexShrink: 0 }}>
            <AlertCircle size={28} />
         </div>
         <div className="flex-col" style={{ gap: '8px' }}>
            <h4 style={{ fontSize: '18px', fontWeight: '900', color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Giao Thức Kiểm Soát Nợ</h4>
            <p style={{ fontSize: '14px', color: '#b45309', fontWeight: '500', lineHeight: '1.6' }}>
              Các đại lý vượt ngưỡng <strong style={{ color: '#92400e', fontWeight: '900' }}>90% hạn mức tín dụng</strong> sẽ được đánh dấu để kiểm toán thanh khoản. 
              Việc vi phạm ngưỡng 100% sẽ dẫn đến việc khóa kho hàng tự động và hạn chế quyền truy cập hệ thống. 
              Vui lòng thực hiện thanh toán đối soát công nợ trước khi tiếp tục nâng mức hạn mức tín dụng.
            </p>
         </div>
      </div>
    </div>
  );
}



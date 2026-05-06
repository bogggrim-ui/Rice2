import { InventoryService } from "@/application/use-cases/InventoryService";
import { PrismaInventoryRepository } from "@/infrastructure/repositories/PrismaRepositories";
import { AuditService } from "@/application/use-cases/AuditService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  Package, 
  History, 
  TrendingDown, 
  ArrowRightLeft,
  Calendar
} from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";

import { InventoryPredictor } from "@/application/use-cases/InventoryPredictor";

// Initialize services
const repo = new PrismaInventoryRepository();
const audit = new AuditService();
const predictor = new InventoryPredictor();
const inventoryService = new InventoryService(repo, audit, predictor);

export default async function InventoryDashboard() {
  const products = await inventoryService.getInventoryOverview();
  const { expiringSoonList, expiredCount } = await inventoryService.checkExpiringBatches();
  const lowStockAlerts = await inventoryService.getLowStockAlerts(50); // Threshold 50kg

  // Calculate stats
  const totalItems = products.length;
  const outOfStock = products.filter(p => p.stock <= 0).length;
  const totalStockValue = products.reduce((sum, p) => sum + (p.stock * p.basePrice), 0);

  return (
    <div className="p-6 space-y-6 bg-[#f8fafc] min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Báo cáo Kho Nông Sản</h1>
          <p className="text-slate-500">Giám sát tồn kho, hạn sử dụng và luân chuyển hàng hóa</p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/inventory/transfer">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
              <ArrowRightLeft className="w-4 h-4" />
              Điều chuyển kho
            </button>
          </Link>
          <Link href="/admin/products">
            <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100">
              <Package className="w-4 h-4" />
              Quản lý Sản phẩm
            </button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Tổng giá trị kho</CardTitle>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Package className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalStockValue)}
            </div>
            <p className="text-xs text-slate-400 mt-1">Dựa trên giá niêm yết</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Sản phẩm hết hàng</CardTitle>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
              <TrendingDown className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{outOfStock} / {totalItems}</div>
            <p className="text-xs text-rose-500 mt-1 font-medium">Cần nhập hàng ngay</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Hàng sắp hết hạn</CardTitle>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Calendar className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{expiringSoonList.length}</div>
            <p className="text-xs text-amber-600 mt-1 font-medium">Trong 30 ngày tới</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Lô hàng đã quá hạn</CardTitle>
            <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{expiredCount}</div>
            <p className="text-xs text-slate-400 mt-1">Chờ xử lý tiêu hủy/thanh lý</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Product Table */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-sm bg-white overflow-hidden">
            <CardHeader className="border-b border-slate-50 bg-white">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Package className="w-5 h-5 text-indigo-500" />
                Tình trạng tồn kho sản phẩm
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50/50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Sản phẩm</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Danh mục</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Tồn kho</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Dự báo DOI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {products.map((p: any) => (
                      <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-900">{p.name}</div>
                          <div className="text-xs text-slate-400">{p.sku}</div>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="outline" className="bg-indigo-50/50 text-indigo-600 border-indigo-100 font-normal">
                            {p.category?.name || "Chưa phân loại"}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className={`font-semibold ${p.stock <= 20 ? 'text-rose-600' : 'text-slate-700'}`}>
                              {p.stock} {p.unit}
                            </span>
                            {p.stock <= 20 && (
                              <Badge className="bg-rose-100 text-rose-600 border-none text-[10px] h-4">THẤP</Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-slate-500 text-sm">-- ngày</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Alerts */}
        <div className="space-y-6">
          {/* Low Stock Alerts */}
          <Card className="border-none shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-500" />
                Cảnh báo tồn kho
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {lowStockAlerts.length > 0 ? (
                lowStockAlerts.map((alert: any, idx: number) => (
                  <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-rose-50/50 border border-rose-100">
                    <div className="mt-1">
                      <div className="font-medium text-slate-900 text-sm">{alert.name}</div>
                      <div className="text-xs text-rose-600">Còn lại {alert.quantity}kg - Dưới mức an toàn</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-slate-400 text-center py-4">Không có cảnh báo tồn kho</div>
              )}
            </CardContent>
          </Card>

          {/* Expiring Soon */}
          <Card className="border-none shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <History className="w-5 h-5 text-amber-500" />
                Sắp hết hạn
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {expiringSoonList.length > 0 ? (
                expiringSoonList.map((batch: any, idx: number) => (
                  <div key={idx} className="flex flex-col gap-1 p-3 rounded-xl bg-amber-50/50 border border-amber-100">
                    <div className="font-medium text-slate-900 text-sm">{batch.product}</div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-amber-700">Hết hạn trong {formatDistanceToNow(new Date(batch.expiryDate), { locale: vi })}</span>
                      <span className="text-xs font-semibold text-slate-600">{batch.quantity}kg</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-slate-400 text-center py-4">Không có lô hàng sắp hết hạn</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

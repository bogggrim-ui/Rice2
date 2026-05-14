import { registry } from "@/application/registry";
import { 
  Plus, 
  Package, 
  ChevronRight, 
  ImageIcon,
  Search,
  Filter,
  ArrowUpDown,
  FileDown,
  Sparkles
} from "lucide-react";
import ProductManager from "./_components/ProductManager";

const inventoryService = registry.inventoryService;

export default async function AdminProductsPage() {
  const settled = await Promise.allSettled([
    inventoryService.getInventoryOverview(),
    inventoryService.getAllCategories(),
  ]);

  if (settled.some((r) => r.status === "rejected")) {
    for (const r of settled) {
      if (r.status === "rejected") console.error("[AdminProductsPage]", r.reason);
    }
  }

  const products = settled[0].status === "fulfilled" ? settled[0].value : [];
  const categories = settled[1].status === "fulfilled" ? settled[1].value : [];
  const dataLoadFailed = settled.some((r) => r.status === "rejected");

  return (
    <div className="flex-col" style={{ gap: '48px' }}>
      {/* Header Section */}
      <div className="flex-row animate-reveal" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div className="status-pill premium" style={{ marginBottom: '12px' }}>
            <Sparkles size={12} style={{ marginRight: '6px' }} />
            System Administration
          </div>
          <h1 style={{ fontSize: '40px', fontWeight: '900', color: 'var(--color-text-primary)', letterSpacing: '-0.03em', lineHeight: '1' }}>
            Quản lý <span style={{ color: 'var(--color-primary)' }}>Sản Phẩm</span>
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontWeight: '600', marginTop: '12px', fontSize: '16px' }}>
            Trung tâm điều phối và quản lý danh mục sản phẩm toàn quốc.
          </p>
        </div>
        <div className="flex-row" style={{ gap: '16px' }}>
          <button className="btn-secondary" style={{ padding: '14px 28px', borderRadius: '16px' }}>
            <FileDown size={20} />
            <span>Xuất Báo Cáo</span>
          </button>
        </div>
      </div>

      <ProductManager
        products={products}
        categories={categories}
        dataLoadFailed={dataLoadFailed}
      />
    </div>
  );
}

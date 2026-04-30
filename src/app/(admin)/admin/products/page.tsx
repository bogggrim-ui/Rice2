import { registry } from "@/application/registry";
import { 
  Plus, 
  Package, 
  ChevronRight, 
  ImageIcon,
  Search,
  Filter,
  ArrowUpDown,
  FileDown
} from "lucide-react";
import ProductManager from "./_components/ProductManager";

const inventoryService = registry.inventoryService;

export default async function AdminProductsPage() {
  const products = await inventoryService.getInventoryOverview();
  const categories = await inventoryService.getAllCategories();

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>Hệ Thống Sản Phẩm</h1>
          <p style={{ color: '#64748b', fontWeight: '600', marginTop: '4px' }}>Trung tâm điều phối và quản lý danh mục sản phẩm toàn quốc.</p>
        </div>
        <div className="flex-row" style={{ gap: '16px' }}>
          <button className="btn-secondary" style={{ padding: '12px 24px' }}>
            <FileDown size={20} />
            Xuất Báo Cáo
          </button>
        </div>
      </div>

      <ProductManager products={products} categories={categories} />
    </div>
  );
}

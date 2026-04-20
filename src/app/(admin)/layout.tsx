import { auth } from "@/infrastructure/auth/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import "../admin.css";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  
  if (session?.user?.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>Rice ERP</h2>
        </div>
        <nav className="sidebar-nav">
          <Link href="/admin/dashboard" className="nav-item active">Dashboard</Link>
          <Link href="/admin/products" className="nav-item">Sản phẩm</Link>
          <Link href="/admin/inventory" className="nav-item">Kho hàng</Link>
          <Link href="/admin/orders" className="nav-item">Đơn hàng</Link>
          <Link href="/admin/agencies" className="nav-item">Đại lý</Link>
          <Link href="/admin/commissions" className="nav-item">Hoa hồng</Link>
          <Link href="/admin/audit" className="nav-item">Nhật ký</Link>
        </nav>
      </aside>

      <main className="content">
        <header className="topbar">
          <div className="user-info">
            <span>{session.user?.name}</span>
            <div className="role-badge">ADMIN</div>
          </div>
        </header>
        <section className="page-content">
          {children}
        </section>
      </main>
    </div>
  );
}

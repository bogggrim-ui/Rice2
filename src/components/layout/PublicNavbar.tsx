"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function PublicNavbar() {
  const pathname = usePathname();
  
  // Don't show navbar in admin dashboards to avoid clutter
  if (pathname?.startsWith("/admin")) return null;

  return (
    <nav className="navbar-glass">
      <div className="nav-content">
        <Link href="/" className="nav-logo">
          <span className="logo-icon">🌾</span>
          <span className="logo-text">Rice ERP</span>
        </Link>

        <div className="nav-links">
          <Link href="/products" className={pathname === "/products" ? "active" : ""}>
             Marketplace
          </Link>
          <Link href="/about" className={pathname === "/about" ? "active" : ""}>
            Câu chuyện
          </Link>
        </div>

        <div className="nav-actions">
           <Link href="/login" className="btn-login-outline">Đăng nhập</Link>
           <Link href="/register" className="btn-join">Tham gia ngay</Link>
        </div>
      </div>

      <style jsx>{`
        .navbar-glass {
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(10, 10, 10, 0.7);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          height: 64px;
          display: flex;
          align-items: center;
        }

        .nav-content {
          max-width: 1200px;
          width: 100%;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 var(--spacing-6);
        }

        .nav-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          color: white;
          font-weight: 800;
          font-size: var(--text-lg);
        }

        .nav-links {
          display: flex;
          gap: var(--spacing-8);
        }

        .nav-links :global(a) {
          text-decoration: none;
          color: white;
          opacity: 0.6;
          font-size: var(--text-sm);
          font-weight: 600;
          transition: all 0.2s;
        }

        .nav-links :global(a.active),
        .nav-links :global(a:hover) {
          opacity: 1;
          color: var(--color-accent);
        }

        .nav-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .btn-login-outline {
          color: white;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          padding: 6px 16px;
          border-radius: 99px;
          transition: background 0.2s;
        }
        .btn-login-outline:hover {
          background: rgba(255,255,255,0.05);
        }

        .btn-join {
          background: var(--color-accent);
          color: var(--color-bg-primary);
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          padding: 6px 16px;
          border-radius: 99px;
          transition: transform 0.2s;
        }
        .btn-join:hover {
          transform: translateY(-1px);
          filter: brightness(1.1);
        }
      `}</style>
    </nav>
  );
}

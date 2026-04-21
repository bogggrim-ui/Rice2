"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function PublicNavbar() {
  const pathname = usePathname();
  
  // Don't show navbar in admin dashboards to avoid clutter
  if (pathname?.startsWith("/admin")) return null;

  return (
    <nav className="navbar-nexus">
      <div className="nav-content">
        <Link href="/" className="nav-logo group">
          <div className="logo-icon-wrapper group-hover:scale-110 transition-transform duration-500">
             <span className="logo-icon">🌾</span>
          </div>
          <span className="logo-text font-display-nexus">Rice <span className="text-accent">ERP</span></span>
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
           <Link href="/login" className="btn-login-nexus">Login</Link>
           <Link href="/register" className="btn-join-nexus">Get Started</Link>
        </div>
      </div>

      <style jsx>{`
        .navbar-nexus {
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(12, 19, 36, 0.4);
          backdrop-filter: blur(20px) saturate(180%);
          border-bottom: 1px solid rgba(255, 255, 255, 0.03);
          height: 72px;
          display: flex;
          align-items: center;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .nav-content {
          max-width: 1200px;
          width: 100%;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 var(--spacing-8);
        }

        .nav-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          color: white;
          font-weight: 900;
          font-size: 20px;
        }
        
        .logo-icon-wrapper {
          width: 36px;
          height: 36px;
          background: rgba(255, 215, 0, 0.1);
          border: 1px solid rgba(255, 215, 0, 0.2);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
        }

        .nav-links {
          display: flex;
          gap: 40px;
          background: rgba(255,255,255,0.03);
          padding: 8px 24px;
          border-radius: 99px;
          border: 1px solid rgba(255,255,255,0.05);
        }

        .nav-links :global(a) {
          text-decoration: none;
          color: white;
          opacity: 0.5;
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          transition: all 0.3s ease;
        }

        .nav-links :global(a.active),
        .nav-links :global(a:hover) {
          opacity: 1;
          color: var(--color-accent);
          text-shadow: 0 0 10px rgba(255, 215, 0, 0.3);
        }

        .nav-actions {
          display: flex;
          gap: 16px;
          align-items: center;
        }

        .btn-login-nexus {
          color: white;
          text-decoration: none;
          font-size: 12px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          padding: 10px 24px;
          opacity: 0.8;
          transition: all 0.3s;
        }
        .btn-login-nexus:hover {
          opacity: 1;
          background: rgba(255,255,255,0.05);
          border-radius: 99px;
        }

        .btn-join-nexus {
          background: var(--color-accent);
          color: #0c1324;
          text-decoration: none;
          font-size: 11px;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          padding: 12px 28px;
          border-radius: 99px;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          box-shadow: 0 4px 20px -5px rgba(255, 215, 0, 0.4);
        }
        .btn-join-nexus:hover {
          transform: translateY(-2px) scale(1.02);
          box-shadow: 0 8px 30px -5px rgba(255, 215, 0, 0.6);
          filter: brightness(1.1);
        }
      `}</style>
    </nav>
  );
}

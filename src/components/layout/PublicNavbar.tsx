"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sprout, ChevronRight, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import './navbar.css';

export function PublicNavbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on path change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const isHiddenPath = 
    pathname === "/" ||
    pathname?.startsWith("/admin") || 
    pathname?.startsWith("/agency") || 
    pathname?.startsWith("/partner") || 
    pathname?.startsWith("/owner") || 
    pathname?.includes("/login") || 
    pathname?.includes("/register") || 
    pathname?.includes("/account") ||
    pathname?.includes("/change-password") ||
    pathname?.includes("/logout");

  if (isHiddenPath) return null;

  return (
    <>
      <nav className={`navbar-main ${isScrolled ? 'scrolled' : ''}`}>
        <div className="nav-container">
          <div className="nav-glass-shell">
            
            {/* Logo Section */}
            <Link href="/" className="brand-link">
              <div className="brand-logo-wrapper">
                <Sprout size={20} style={{ color: '#fbbf24' }} />
              </div>
              <div className="brand-text-group">
                <span className="brand-name">
                  AGRI<span>SYSTEM</span>
                </span>
                <span className="brand-tagline">Nông Sản Số</span>
              </div>
            </Link>

            {/* Center Navigation (Desktop) */}
            <div className="nav-menu-center">
              {[
                { name: 'Sản phẩm', href: '/products' },
                { name: 'Marketplace', href: '/marketplace' },
                { name: 'Câu chuyện', href: '/stories' },
              ].map((item) => (
                <Link 
                  key={item.href}
                  href={item.href} 
                  className={`nav-link-item ${pathname === item.href ? 'active' : ''}`}
                >
                  {item.name}
                </Link>
              ))}
              
              <div className="nav-v-divider" />
              
              <Link href="/partner" className="nav-link-item partner-btn-link">
                Trở thành đối tác
              </Link>
            </div>

            {/* Right Actions (Desktop) */}
            <div className="nav-actions-right desktop-only">
              <Link href="/login" className="login-link">
                Đăng nhập
              </Link>
              
              <Link href="/register" className="cta-button-gold">
                Bắt đầu ngay
                <ChevronRight size={14} className="cta-icon" />
              </Link>
            </div>

            {/* Mobile Toggle */}
            <button 
              className="mobile-menu-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div className={`mobile-menu-overlay ${isMobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-content">
          <div className="mobile-nav-links">
            <Link href="/products" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Sản phẩm</Link>
            <Link href="/marketplace" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Marketplace</Link>
            <Link href="/stories" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Câu chuyện</Link>
            <Link href="/partner" className="mobile-nav-link partner-link" onClick={() => setIsMobileMenuOpen(false)}>Trở thành đối tác</Link>
          </div>
          
          <div className="mobile-nav-divider" />
          
          <div className="mobile-nav-actions">
            <Link href="/login" className="mobile-login-btn" onClick={() => setIsMobileMenuOpen(false)}>Đăng nhập</Link>
            <Link href="/register" className="mobile-cta-btn" onClick={() => setIsMobileMenuOpen(false)}>
              Bắt đầu ngay
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

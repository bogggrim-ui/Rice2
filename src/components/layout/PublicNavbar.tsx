"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sprout, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import './navbar.css';

export function PublicNavbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHiddenPath = 
    pathname === "/" ||
    pathname?.startsWith("/admin") || 
    pathname?.startsWith("/agency") || 
    pathname?.startsWith("/partner") || 
    pathname?.includes("/login") || 
    pathname?.includes("/register") || 
    pathname?.includes("/account") ||
    pathname?.includes("/logout");

  if (isHiddenPath) return null;

  return (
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

          {/* Center Navigation */}
          <div className="nav-menu-center">
            {[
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

          {/* Right Actions */}
          <div className="nav-actions-right">
            <Link href="/login" className="login-link">
              Đăng nhập
            </Link>
            
            <Link href="/register" className="cta-button-gold">
              Bắt đầu ngay
              <ChevronRight size={14} className="cta-icon" />
            </Link>
          </div>

        </div>
      </div>
    </nav>
  );
}

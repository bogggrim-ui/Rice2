"use client";

import Image from "next/image";
import Link from "next/link";
import { Shield, Sprout, TrendingUp, Users, Cpu, Globe } from "lucide-react";
import { PUBLIC_PRODUCT_IMAGE_PLACEHOLDER } from "@/lib/image-utils";
import "./about.css";

export default function AboutPage() {
  return (
    <main className="about-page">
      {/* Background Decorative Elements */}
      <div className="light-leak light-leak-gold" />
      <div className="light-leak light-leak-green" />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <div className="nexus-badge-protocol mb-6">
              <span className="animate-pulse">●</span> Luminous Agronomy Mission
            </div>
            <h1 className="hero-title font-display-nexus">
              Câu Chuyện <span className="text-accent">Gạo & Công Nghệ</span>
            </h1>
            <p className="hero-description font-body">
              Chúng tôi không chỉ xây dựng một phần mềm quản lý. Chúng tôi đang kiến tạo một hệ sinh thái số, 
              nơi truyền thống nông nghiệp ngàn đời giao thoa cùng sức mạnh của trí tuệ nhân tạo.
            </p>
          </div>
          <div className="hero-visual">
            <div className="image-container glass-card">
              <img 
                src={PUBLIC_PRODUCT_IMAGE_PLACEHOLDER}
                alt="AgriSystem Vision" 
                className="hero-img"
              />
              <div className="image-overlay" />
            </div>
          </div>
        </div>
      </section>

      {/* Core Values / Stats */}
      <section className="values-section">
        <div className="container">
          <div className="grid-nexus">
            <div className="value-card glass-card">
              <div className="value-icon"><Sprout /></div>
              <h3>Gốc Rễ Nông Nghiệp</h3>
              <p>Thấu hiểu từng hạt gạo, từng nỗi lo của người nông dân và đại lý.</p>
            </div>
            <div className="value-card glass-card">
              <div className="value-icon"><Cpu /></div>
              <h3>Sức Mạnh AI</h3>
              <p>Tích hợp Gemini AI dự báo nhu cầu và tối ưu hóa dòng tiền thực tế.</p>
            </div>
            <div className="value-card glass-card">
              <div className="value-icon"><Shield /></div>
              <h3>Minh Bạch Tuyệt Đối</h3>
              <p>Kiến trúc Clean Architecture và cơ chế AuditLog không thể sửa xóa.</p>
            </div>
          </div>
        </div>
      </section>

      {/* The Story / Content */}
      <section className="story-content-section">
        <div className="container narrow">
          <div className="glass-card story-body">
            <h2>Sứ Mệnh Của Chúng Tôi</h2>
            <p>
              Hệ thống AgriSystem (Luminous Agronomy) ra đời với mục tiêu giải quyết triệt để các bài toán 
              quản trị cốt lõi trong ngành lúa gạo: từ quản lý kho đa điểm theo thời gian thực, 
              đến việc xây dựng mạng lưới CTV đa tầng minh bạch.
            </p>
            
            <div className="feature-list">
              <div className="feature-item">
                <div className="feature-bullet"><Globe /></div>
                <div>
                  <h4>Kết Nối Đa Tầng</h4>
                  <p>Hệ thống MLM thông minh với cơ chế hoa hồng chênh lệch (Gap Commission) giúp mở rộng mạng lưới bán hàng không giới hạn.</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-bullet"><TrendingUp /></div>
                <div>
                  <h4>Tối Ưu Vận Hành</h4>
                  <p>Smart Routing tự động điều hướng đơn hàng đến kho đại lý gần nhất, tiết kiệm chi phí và thời gian giao hàng.</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-bullet"><Users /></div>
                <div>
                  <h4>Đồng Hành Cùng Đối Tác</h4>
                  <p>Hệ thống Academy tích hợp giúp CTV nâng cao kiến thức sản phẩm và kỹ năng bán hàng một cách chuyên nghiệp.</p>
                </div>
              </div>
            </div>

            <div className="cta-wrapper">
              <Link href="/register" className="btn-join-nexus py-4 px-8 text-lg">
                Bắt Đầu Hành Trình Cùng Chúng Tôi
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
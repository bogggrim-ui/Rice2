import React from "react";
import { BookOpen } from "lucide-react";
import Link from "next/link";

export default function StoriesPage() {
  return (
    <div className="flex-col" style={{ background: "#ffffff", minHeight: "100vh", color: "#0f172a" }}>
      <section
        style={{
          padding: "160px 0 100px",
          textAlign: "center",
          background: "linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-10%",
            right: "-5%",
            width: "600px",
            height: "600px",
            background: "radial-gradient(circle, rgba(16, 185, 129, 0.05) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />

        <div style={{ maxWidth: "800px", margin: "0 auto", padding: "0 20px", position: "relative", zIndex: 1 }}>
          <div className="status-pill premium" style={{ width: "fit-content", margin: "0 auto 24px" }}>
            <BookOpen size={14} style={{ marginRight: "8px" }} />
            SUCCESS STORIES
          </div>
          <h1
            className="font-display-nexus"
            style={{
              fontSize: "clamp(42px, 8vw, 72px)",
              fontWeight: "950",
              marginBottom: "24px",
              letterSpacing: "-0.05em",
              color: "#064e3b",
              lineHeight: "1",
            }}
          >
            Câu chuyện <br />
            <span style={{ color: "#10b981" }}>Thành công</span>
          </h1>
          <p style={{ fontSize: "20px", color: "#64748b", lineHeight: "1.6", fontWeight: "500" }}>
            Trang này chỉ hiển thị nội dung thật từ đối tác. Hiện chưa có câu chuyện được xuất bản trong hệ
            thống.
          </p>
        </div>
      </section>

      <section style={{ maxWidth: "720px", margin: "0 auto 120px", padding: "0 24px", textAlign: "center" }}>
        <p style={{ fontSize: "17px", color: "#475569", lineHeight: "1.8", marginBottom: "40px" }}>
          Nếu bạn là đối tác và muốn chia sẻ case study, vui lòng liên hệ đội vận hành để được hướng dẫn đăng
          tải — chúng tôi không dùng dữ liệu mẫu trên trang công khai.
        </p>
        <Link
          href="/register"
          className="btn-primary"
          style={{ padding: "18px 36px", fontSize: "16px", borderRadius: "20px", display: "inline-block" }}
        >
          Đăng ký đối tác
        </Link>
      </section>
    </div>
  );
}

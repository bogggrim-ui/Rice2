import Link from "next/link";

export default function PartnerRewardsPage() {
  return (
    <div className="partner-theme" style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px" }}>
      <h1 style={{ fontSize: 28, fontWeight: 900, color: "white", marginBottom: 12 }}>Phần thưởng</h1>
      <p style={{ color: "rgba(255,255,255,0.65)", lineHeight: 1.6, marginBottom: 24 }}>
        Trang đang được hoàn thiện. Bạn có thể xem tổng quan và hỗ trợ từ menu phía trên.
      </p>
      <Link
        href="/partner/dashboard"
        style={{
          display: "inline-block",
          padding: "12px 20px",
          borderRadius: 12,
          background: "var(--portal-accent)",
          color: "#0f172a",
          fontWeight: 800,
          textDecoration: "none",
        }}
      >
        Về tổng quan
      </Link>
    </div>
  );
}

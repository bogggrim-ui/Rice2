import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { redirect } from "next/navigation";
import { 
  Users, 
  UserPlus, 
  Mail, 
  Phone, 
  Calendar, 
  ShieldCheck,
  Search,
  ExternalLink
} from "lucide-react";
import React from "react";
import PartnerListClient from "./_components/PartnerListClient";
import "@/app/agency.css";

export default async function AgencyPartnersPage() {
  const session = await auth();
  if (session?.user?.role !== "AGENCY" && session?.user?.role !== "ADMIN") redirect("/login");

  const userId = session.user.id!;

  const partners = await prisma.user.findMany({
    where: { 
      uplineId: userId,
      role: "PARTNER"
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="dashboard-container">
      <div className="dot-pattern" />
      
      <div className="dashboard-header">
        <div>
          <h1 className="header-title">
            Quản lý <span className="text-glow-gold" style={{ color: '#fbbf24' }}>Cộng tác viên</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={16} color="#fbbf24" /> Quản lý mạng lưới và cấp tài khoản trực tiếp cho CTV của bạn.
          </p>
        </div>
      </div>

      <PartnerListClient initialPartners={partners} />
    </div>
  );
}

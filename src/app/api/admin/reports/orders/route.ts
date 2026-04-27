
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/client";
import ExcelJS from "exceljs";
import { auth } from "@/infrastructure/auth/auth";

const SYSTEM_ADMIN_EMAILS = (process.env.SYSTEM_ADMIN_EMAILS || "").split(",").map(e => e.trim());

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email || !SYSTEM_ADMIN_EMAILS.includes(session.user.email)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Orders");

  worksheet.columns = [
    { header: "Order #", key: "orderNumber", width: 15 },
    { header: "Customer", key: "customer", width: 25 },
    { header: "Date", key: "date", width: 20 },
    { header: "Status", key: "status", width: 15 },
    { header: "Total Amount", key: "amount", width: 15 },
    { header: "Payment Method", key: "method", width: 20 },
  ];

  const orders = await prisma.order.findMany({
    include: {
      user: {
        select: { name: true, email: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  orders.forEach((order: any) => {
    worksheet.addRow({
      orderNumber: order.orderNumber,
      customer: order.user.name || order.user.email,
      date: order.createdAt.toISOString(),
      status: order.status,
      amount: Number(order.finalAmount),
      method: order.paymentMethod,
    });
  });

  // Style the header
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  const buffer = await workbook.xlsx.writeBuffer();

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="orders_report.xlsx"',
    },
  });
}

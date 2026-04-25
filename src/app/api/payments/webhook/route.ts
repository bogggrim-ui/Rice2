import { NextResponse } from "next/server";
export const runtime = "edge";

import { OrderService } from "@/application/use-cases/OrderService";
import { AuditService } from "@/application/use-cases/AuditService";

const orderService = new OrderService();
const auditService = new AuditService();

export async function POST(req: Request) {
  try {
    const data = await req.json();

    /**
     * VIETQR WEBHOOK SECURITY:
     * In a real app, verify the HMAC signature or API key from the provider (PayOS/Casso).
     */
    const apiKey = req.headers.get("x-api-key");
    if (apiKey !== process.env.PAYMENT_WEBHOOK_KEY) {
       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Typical data structure: { orderId: "...", transactionId: "...", amount: 100000 }
    const { orderId, transactionId, amount } = data;

    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
    }

    await orderService.finalizeOrderPayment(orderId, transactionId);

    await auditService.logAction(
      "SYSTEM",
      "PAYMENT_WEBHOOK_RECEIVED",
      "Order",
      orderId,
      { transactionId, amount }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Payment Webhook Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}



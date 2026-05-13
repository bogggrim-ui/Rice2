import { NextResponse } from "next/server";


import { registry } from "@/application/registry";
import { prisma } from "@/infrastructure/database/client";

const orderService = registry.orderService;
const auditService = registry.auditService;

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

    const idemKey = `${orderId}:${transactionId ?? "na"}`;
    const existing = await prisma.idempotencyRecord.findUnique({
      where: { scope_key: { scope: "payment_webhook", key: idemKey } },
    });
    if (existing) {
      return NextResponse.json({ success: true, duplicate: true });
    }

    await orderService.finalizeOrderPayment(orderId, transactionId);

    await prisma.idempotencyRecord.create({
      data: {
        scope: "payment_webhook",
        key: idemKey,
        responseJson: { ok: true, orderId, transactionId, amount } as object,
      },
    });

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



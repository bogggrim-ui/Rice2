import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/client";
import bcrypt from "bcryptjs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pin = searchParams.get("pin");
  const pass = searchParams.get("pass");
  const email = "yukimura2912@agrisystem.com";

  if (pin !== "agri2026") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!pass) {
    return NextResponse.json({ error: "Missing password" }, { status: 400 });
  }

  try {
    const hashedPassword = await bcrypt.hash(pass, 10);
    
    await prisma.user.update({
      where: { email },
      data: { 
        password: hashedPassword,
        status: "APPROVED" 
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: `Password updated for ${email} using server-side bcrypt.`,
      hashPrefix: hashedPassword.substring(0, 10)
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

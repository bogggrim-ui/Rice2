import { prisma } from "@/infrastructure/database/client";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const userCount = await prisma.user.count();
    const users = await prisma.user.findMany({
      select: {
        email: true,
        role: true,
        status: true,
      },
      take: 10,
    });

    return NextResponse.json({
      message: "Database connection successful",
      totalUsers: userCount,
      sampleUsers: users,
      env: process.env.NODE_ENV,
      dbUrlExists: !!process.env.DATABASE_URL,
    });
  } catch (error: any) {
    return NextResponse.json({
      error: "Database connection failed",
      details: error.message,
    }, { status: 500 });
  }
}

import "dotenv/config";
import {
  PrismaClient,
  Role,
  UserStatus,
  MemberVerificationStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL || "";
const isSqlite = connectionString.startsWith("file:");

let prisma: PrismaClient;

if (isSqlite) {
  prisma = new PrismaClient();
} else {
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  prisma = new PrismaClient({ adapter });
}

/**
 * One-time OWNER bootstrap for production/staging (no demo catalog).
 * Set BOOTSTRAP_OWNER=1 and OWNER_EMAIL + OWNER_PASSWORD, then run: npm run seed
 */
async function bootstrapOwnerIfRequested() {
  if (process.env.BOOTSTRAP_OWNER !== "1") return;

  const email = process.env.OWNER_EMAIL?.trim();
  const password = process.env.OWNER_PASSWORD?.trim();
  if (!email || !password) {
    console.warn(
      "[seed] BOOTSTRAP_OWNER=1 nhưng thiếu OWNER_EMAIL hoặc OWNER_PASSWORD — bỏ qua bootstrap."
    );
    return;
  }

  const name = process.env.OWNER_NAME?.trim() || "Platform Owner";
  const phone = process.env.OWNER_PHONE?.trim() || null;
  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: {
      name,
      phone: phone ?? undefined,
      password: hashedPassword,
      role: Role.OWNER,
      status: UserStatus.APPROVED,
      memberVerificationStatus: MemberVerificationStatus.NONE,
      requiresPasswordChange: process.env.OWNER_FORCE_PASSWORD_CHANGE === "1",
    },
    create: {
      email,
      name,
      phone: phone ?? undefined,
      password: hashedPassword,
      role: Role.OWNER,
      status: UserStatus.APPROVED,
      memberVerificationStatus: MemberVerificationStatus.NONE,
      requiresPasswordChange: process.env.OWNER_FORCE_PASSWORD_CHANGE === "1",
    },
  });

  console.log(`[seed] Đã upsert tài khoản OWNER: ${email}`);
  console.warn(
    "[seed] Xoá BOOTSTRAP_OWNER / OWNER_PASSWORD khỏi môi trường sau khi deploy xong; đổi mật khẩu ngay."
  );
}

async function main() {
  await bootstrapOwnerIfRequested();

  if (process.env.BOOTSTRAP_OWNER !== "1") {
    console.log(
      "prisma/seed.ts: không chèn dữ liệu demo. Đặt BOOTSTRAP_OWNER=1 + OWNER_EMAIL + OWNER_PASSWORD để tạo OWNER lần đầu (xem docs/deploy-production.md)."
    );
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

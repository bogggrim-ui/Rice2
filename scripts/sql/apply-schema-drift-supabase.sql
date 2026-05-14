-- =============================================================================
-- Bổ sung schema Postgres cho Rice2 / AgriSystem (đồng bộ với prisma/schema.prisma)
-- Sinh bằng: prisma migrate diff --from-schema-datasource --to-schema-datamodel --script
-- =============================================================================
--
-- Trước khi chạy:
--   1) Backup / snapshot database (Supabase Dashboard → Database → Backups).
--   2) Chạy trên ĐÚNG project Supabase mà Vercel đang dùng (cùng DATABASE_URL).
--   3) Chạy MỘT LẦN. Nếu lỗi "already exists", xóa/bỏ qua phần đã tạo rồi chạy tiếp
--      (hoặc báo lỗi cụ thể để chỉnh tay).
--
-- Sau khi chạy thành công (máy local, env trỏ cùng DB production):
--   npx prisma migrate resolve --applied 00000000000000_init
--   npx prisma migrate deploy
--
-- Giải thích: DB của bạn đã có bảng (db push / cũ) nên `migrate deploy` báo P3005.
-- File này áp phần CHÊNH LỆCH. `migrate resolve` báo cho Prisma: migration init coi
-- như đã áp dụng (sau khi DB đã khớp schema). Lệnh `migrate deploy` sau đó sẽ no-op
-- nếu chỉ có một migration init trong repo.
-- =============================================================================

-- CreateEnum
CREATE TYPE "MemberVerificationStatus" AS ENUM ('NONE', 'PENDING_VERIFICATION', 'VERIFIED', 'REJECTED', 'SUSPENDED', 'ADMIN_GRANTED');

-- CreateEnum
CREATE TYPE "VerificationRiskLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "MemberVerificationReviewDecision" AS ENUM ('VERIFY', 'REJECT', 'REQUEST_RECHECK', 'SUSPEND');

-- CreateEnum
CREATE TYPE "AdminGrantEventType" AS ENUM ('GRANT', 'REVOKE');

-- CreateEnum
CREATE TYPE "SalesChannel" AS ENUM ('RETAIL', 'WHOLESALE', 'MARKETPLACE_B2B');

-- CreateEnum
CREATE TYPE "TradeContractStatus" AS ENUM ('NEGOTIATING', 'AGREED', 'ORDERED', 'SETTLED', 'DISPUTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "EscrowStatus" AS ENUM ('HELD', 'RELEASED', 'REFUNDED', 'FORFEITED');

-- CreateEnum
CREATE TYPE "DisputeStatus" AS ENUM ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "RiskSignalSeverity" AS ENUM ('INFO', 'WARN', 'BLOCK');

-- AlterEnum
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'SELLER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'WHOLESALE_BUYER';

-- AlterTable
ALTER TABLE "Batch" ADD COLUMN     "qualityProfile" JSONB;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "channel" "SalesChannel" NOT NULL DEFAULT 'RETAIL',
ADD COLUMN     "riskScore" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "idempotencyKey" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "commodityType" TEXT,
ADD COLUMN     "grade" TEXT,
ADD COLUMN     "harvestSeason" TEXT,
ADD COLUMN     "origin" TEXT,
ADD COLUMN     "packagingSpec" JSONB,
ALTER COLUMN "images" SET DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "adminGrantedAt" TIMESTAMP(3),
ADD COLUMN     "adminGrantedById" TEXT,
ADD COLUMN     "adminRevokedAt" TIMESTAMP(3),
ADD COLUMN     "adminRevokedById" TEXT,
ADD COLUMN     "isAdminGranted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "lastStepUpAt" TIMESTAMP(3),
ADD COLUMN     "memberVerificationStatus" "MemberVerificationStatus" NOT NULL DEFAULT 'NONE',
ADD COLUMN     "mfaEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "mfaSecretEnc" TEXT,
ADD COLUMN     "roleBeforeAdmin" "Role",
ADD COLUMN     "verificationRiskLevel" "VerificationRiskLevel" NOT NULL DEFAULT 'LOW',
ADD COLUMN     "verificationRiskScore" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "MemberVerificationProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "MemberVerificationStatus" NOT NULL DEFAULT 'PENDING_VERIFICATION',
    "riskLevel" "VerificationRiskLevel" NOT NULL DEFAULT 'LOW',
    "riskScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "submittedAt" TIMESTAMP(3),
    "verifiedAt" TIMESTAMP(3),
    "verifiedById" TEXT,
    "rejectedAt" TIMESTAMP(3),
    "rejectedById" TEXT,
    "rejectionReason" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MemberVerificationProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MemberVerificationDocument" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "documentNumberHash" TEXT,
    "frontImageUrl" TEXT,
    "backImageUrl" TEXT,
    "selfieImageUrl" TEXT,
    "issuingCountry" TEXT,
    "issuedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "isValidated" BOOLEAN NOT NULL DEFAULT false,
    "validationNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MemberVerificationDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MemberVerificationReview" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "reviewedById" TEXT NOT NULL,
    "decision" "MemberVerificationReviewDecision" NOT NULL,
    "reasonCode" TEXT,
    "reasonText" TEXT,
    "snapshotJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MemberVerificationReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminGrantEvent" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "grantedByOwnerId" TEXT,
    "revokedByOwnerId" TEXT,
    "eventType" "AdminGrantEventType" NOT NULL,
    "reason" TEXT,
    "effectiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminGrantEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChannelListing" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "channel" "SalesChannel" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "moq" INTEGER,
    "listPrice" DOUBLE PRECISION,
    "visibility" TEXT NOT NULL DEFAULT 'PUBLIC',
    "slaDays" INTEGER,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChannelListing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TradeContract" (
    "id" TEXT NOT NULL,
    "quotationRequestId" TEXT,
    "buyerUserId" TEXT NOT NULL,
    "sellerUserId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "status" "TradeContractStatus" NOT NULL DEFAULT 'NEGOTIATING',
    "agreedUnitPrice" DOUBLE PRECISION,
    "agreedTotal" DOUBLE PRECISION,
    "currency" TEXT NOT NULL DEFAULT 'VND',
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TradeContract_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TradeOrder" (
    "id" TEXT NOT NULL,
    "tradeNumber" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "orderId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TradeOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EscrowHold" (
    "id" TEXT NOT NULL,
    "tradeContractId" TEXT,
    "orderId" TEXT,
    "amount" DOUBLE PRECISION NOT NULL,
    "status" "EscrowStatus" NOT NULL DEFAULT 'HELD',
    "idempotencyKey" TEXT,
    "releasedAt" TIMESTAMP(3),
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EscrowHold_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DisputeCase" (
    "id" TEXT NOT NULL,
    "tradeContractId" TEXT,
    "orderId" TEXT,
    "openedById" TEXT NOT NULL,
    "status" "DisputeStatus" NOT NULL DEFAULT 'OPEN',
    "reason" TEXT NOT NULL,
    "resolution" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DisputeCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IdempotencyRecord" (
    "id" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "responseJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IdempotencyRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RiskSignalEvent" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "orderId" TEXT,
    "signalType" TEXT NOT NULL,
    "severity" "RiskSignalSeverity" NOT NULL DEFAULT 'INFO',
    "score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RiskSignalEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MemberVerificationProfile_userId_key" ON "MemberVerificationProfile"("userId");

-- CreateIndex
CREATE INDEX "MemberVerificationProfile_status_idx" ON "MemberVerificationProfile"("status");

-- CreateIndex
CREATE INDEX "MemberVerificationProfile_riskLevel_idx" ON "MemberVerificationProfile"("riskLevel");

-- CreateIndex
CREATE INDEX "MemberVerificationProfile_submittedAt_idx" ON "MemberVerificationProfile"("submittedAt");

-- CreateIndex
CREATE INDEX "MemberVerificationDocument_profileId_idx" ON "MemberVerificationDocument"("profileId");

-- CreateIndex
CREATE INDEX "MemberVerificationDocument_documentType_idx" ON "MemberVerificationDocument"("documentType");

-- CreateIndex
CREATE INDEX "MemberVerificationDocument_expiresAt_idx" ON "MemberVerificationDocument"("expiresAt");

-- CreateIndex
CREATE INDEX "MemberVerificationReview_profileId_createdAt_idx" ON "MemberVerificationReview"("profileId", "createdAt");

-- CreateIndex
CREATE INDEX "MemberVerificationReview_reviewedById_createdAt_idx" ON "MemberVerificationReview"("reviewedById", "createdAt");

-- CreateIndex
CREATE INDEX "AdminGrantEvent_userId_createdAt_idx" ON "AdminGrantEvent"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "AdminGrantEvent_eventType_createdAt_idx" ON "AdminGrantEvent"("eventType", "createdAt");

-- CreateIndex
CREATE INDEX "ChannelListing_channel_idx" ON "ChannelListing"("channel");

-- CreateIndex
CREATE INDEX "ChannelListing_isActive_idx" ON "ChannelListing"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "ChannelListing_productId_channel_key" ON "ChannelListing"("productId", "channel");

-- CreateIndex
CREATE UNIQUE INDEX "TradeContract_quotationRequestId_key" ON "TradeContract"("quotationRequestId");

-- CreateIndex
CREATE INDEX "TradeContract_buyerUserId_idx" ON "TradeContract"("buyerUserId");

-- CreateIndex
CREATE INDEX "TradeContract_sellerUserId_idx" ON "TradeContract"("sellerUserId");

-- CreateIndex
CREATE INDEX "TradeContract_status_idx" ON "TradeContract"("status");

-- CreateIndex
CREATE UNIQUE INDEX "TradeOrder_tradeNumber_key" ON "TradeOrder"("tradeNumber");

-- CreateIndex
CREATE UNIQUE INDEX "TradeOrder_contractId_key" ON "TradeOrder"("contractId");

-- CreateIndex
CREATE UNIQUE INDEX "TradeOrder_orderId_key" ON "TradeOrder"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "EscrowHold_idempotencyKey_key" ON "EscrowHold"("idempotencyKey");

-- CreateIndex
CREATE INDEX "EscrowHold_tradeContractId_idx" ON "EscrowHold"("tradeContractId");

-- CreateIndex
CREATE INDEX "EscrowHold_orderId_idx" ON "EscrowHold"("orderId");

-- CreateIndex
CREATE INDEX "EscrowHold_status_idx" ON "EscrowHold"("status");

-- CreateIndex
CREATE INDEX "DisputeCase_tradeContractId_idx" ON "DisputeCase"("tradeContractId");

-- CreateIndex
CREATE INDEX "DisputeCase_orderId_idx" ON "DisputeCase"("orderId");

-- CreateIndex
CREATE INDEX "DisputeCase_status_idx" ON "DisputeCase"("status");

-- CreateIndex
CREATE INDEX "IdempotencyRecord_createdAt_idx" ON "IdempotencyRecord"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "IdempotencyRecord_scope_key_key" ON "IdempotencyRecord"("scope", "key");

-- CreateIndex
CREATE INDEX "RiskSignalEvent_userId_createdAt_idx" ON "RiskSignalEvent"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "RiskSignalEvent_orderId_idx" ON "RiskSignalEvent"("orderId");

-- CreateIndex
CREATE INDEX "RiskSignalEvent_signalType_idx" ON "RiskSignalEvent"("signalType");

-- CreateIndex
CREATE INDEX "Order_channel_idx" ON "Order"("channel");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_idempotencyKey_key" ON "Payment"("idempotencyKey");

-- CreateIndex
CREATE INDEX "Payment_idempotencyKey_idx" ON "Payment"("idempotencyKey");

-- CreateIndex
CREATE INDEX "User_memberVerificationStatus_idx" ON "User"("memberVerificationStatus");

-- CreateIndex
CREATE INDEX "User_isAdminGranted_idx" ON "User"("isAdminGranted");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_adminGrantedById_fkey" FOREIGN KEY ("adminGrantedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_adminRevokedById_fkey" FOREIGN KEY ("adminRevokedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MemberVerificationProfile" ADD CONSTRAINT "MemberVerificationProfile_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MemberVerificationProfile" ADD CONSTRAINT "MemberVerificationProfile_rejectedById_fkey" FOREIGN KEY ("rejectedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MemberVerificationProfile" ADD CONSTRAINT "MemberVerificationProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MemberVerificationDocument" ADD CONSTRAINT "MemberVerificationDocument_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "MemberVerificationProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MemberVerificationReview" ADD CONSTRAINT "MemberVerificationReview_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "MemberVerificationProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MemberVerificationReview" ADD CONSTRAINT "MemberVerificationReview_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminGrantEvent" ADD CONSTRAINT "AdminGrantEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminGrantEvent" ADD CONSTRAINT "AdminGrantEvent_grantedByOwnerId_fkey" FOREIGN KEY ("grantedByOwnerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminGrantEvent" ADD CONSTRAINT "AdminGrantEvent_revokedByOwnerId_fkey" FOREIGN KEY ("revokedByOwnerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChannelListing" ADD CONSTRAINT "ChannelListing_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TradeContract" ADD CONSTRAINT "TradeContract_quotationRequestId_fkey" FOREIGN KEY ("quotationRequestId") REFERENCES "QuotationRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TradeContract" ADD CONSTRAINT "TradeContract_buyerUserId_fkey" FOREIGN KEY ("buyerUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TradeContract" ADD CONSTRAINT "TradeContract_sellerUserId_fkey" FOREIGN KEY ("sellerUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TradeContract" ADD CONSTRAINT "TradeContract_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TradeOrder" ADD CONSTRAINT "TradeOrder_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "TradeContract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TradeOrder" ADD CONSTRAINT "TradeOrder_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EscrowHold" ADD CONSTRAINT "EscrowHold_tradeContractId_fkey" FOREIGN KEY ("tradeContractId") REFERENCES "TradeContract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EscrowHold" ADD CONSTRAINT "EscrowHold_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DisputeCase" ADD CONSTRAINT "DisputeCase_tradeContractId_fkey" FOREIGN KEY ("tradeContractId") REFERENCES "TradeContract"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DisputeCase" ADD CONSTRAINT "DisputeCase_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DisputeCase" ADD CONSTRAINT "DisputeCase_openedById_fkey" FOREIGN KEY ("openedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RiskSignalEvent" ADD CONSTRAINT "RiskSignalEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RiskSignalEvent" ADD CONSTRAINT "RiskSignalEvent_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

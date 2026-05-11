import { createHmac } from "crypto";

function getPepper(): string {
  const pepper = process.env.IDENTITY_AUDIT_PEPPER ?? process.env.AUTH_SECRET;
  if (!pepper) {
    throw new Error("Thiếu IDENTITY_AUDIT_PEPPER hoặc AUTH_SECRET để ghi nhật ký danh tính an toàn.");
  }
  return pepper;
}

export function normalizeCccd(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function normalizeBankAccountNo(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.replace(/\D/g, "");
}

export function hashCccdForAudit(normalizedCccd: string): string {
  return createHmac("sha256", getPepper())
    .update(`cccd:${normalizedCccd}`)
    .digest("hex");
}

export function hashBankAccountForAudit(normalizedAccountNo: string): string {
  return createHmac("sha256", getPepper())
    .update(`bank:${normalizedAccountNo}`)
    .digest("hex");
}

export function computeKycAuditHashes(kycIdNumber: string, bankAccountNumber: string | null | undefined) {
  const cccdNorm = normalizeCccd(kycIdNumber);
  const bankNorm = normalizeBankAccountNo(bankAccountNumber ?? "");
  return {
    cccdHash: hashCccdForAudit(cccdNorm),
    bankHash: bankNorm ? hashBankAccountForAudit(bankNorm) : "",
  };
}

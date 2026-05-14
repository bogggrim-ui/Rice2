/** Next.js / React production often hides real errors behind this boilerplate. */
const INTERNAL_ERROR_PATTERNS: RegExp[] = [
  /An error occurred in the Server Components render/i,
  /omitted in production builds/i,
  /A server error has occurred/i,
  /digest\s*[:=]/i,
];

/**
 * Replaces opaque production errors (Server Components digest, etc.) with Vietnamese copy.
 * Keeps normal Error messages as-is when they look user-safe.
 */
export function sanitizeUserFacingMessage(
  message: string | null | undefined,
  fallback = "Đã xảy ra lỗi. Vui lòng thử lại sau hoặc liên hệ quản trị viên."
): string {
  const m = (message ?? "").trim();
  if (!m) return fallback;
  if (INTERNAL_ERROR_PATTERNS.some((p) => p.test(m))) return fallback;
  return m;
}

export function userFacingErrorFromUnknown(
  err: unknown,
  fallback = "Đã xảy ra lỗi. Vui lòng thử lại sau hoặc liên hệ quản trị viên."
): string {
  const raw =
    err instanceof Error ? err.message : typeof err === "string" ? err : "";
  return sanitizeUserFacingMessage(raw, fallback);
}

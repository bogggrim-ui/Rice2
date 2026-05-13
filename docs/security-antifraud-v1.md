# Security & Anti-Fraud v1 (implementation notes)

Implemented building blocks in code:

- **Payment webhook idempotency**: [`src/app/api/payments/webhook/route.ts`](src/app/api/payments/webhook/route.ts) dedupes by `IdempotencyRecord` (`scope = payment_webhook`).
- **Financial / risk primitives**: [`src/application/use-cases/FinancialRiskService.ts`](src/application/use-cases/FinancialRiskService.ts) — idempotency store, escrow rows, `RiskSignalEvent` logging.
- **Membership governance**: [`src/application/use-cases/MembershipVerificationService.ts`](src/application/use-cases/MembershipVerificationService.ts) + `User` flags / `AdminGrantEvent` audit.
- **MFA placeholders**: `User.mfaEnabled`, `User.mfaSecretEnc`, `User.lastStepUpAt` in Prisma schema (wire to TOTP/WebAuthn in a follow-up).

Recommended next steps (not all coded here):

- Enforce MFA for `OWNER` / `ADMIN` at login.
- Step-up re-auth before `ownerGrantAdminToVerifiedUserAction` / payout approval.
- HMAC verification for external webhooks beyond static API key.
- Reconcile job: `Order` ↔ `Payment` ↔ `LedgerEntry` ↔ `PayoutRequest`.

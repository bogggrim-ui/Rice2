# Agri omnichannel platform — migration strategy

This document describes the **additive → backfill → enforce → cleanup** rollout for schema changes introduced for:

- Agri catalog taxonomy on `Product` / `Batch`
- Omnichannel `Order.channel` + `ChannelListing`
- Membership verification (`PENDING_VERIFICATION` → `VERIFIED` → `ADMIN_GRANTED`) and `AdminGrantEvent`
- Marketplace trade core (`TradeContract`, `TradeOrder`)
- Finance & risk (`EscrowHold`, `DisputeCase`, `IdempotencyRecord`, `RiskSignalEvent`, `Payment.idempotencyKey`)

## Phase 1 — Additive schema (no behavior change)

1. Deploy migration that only **adds** columns/tables with safe defaults:
   - `User.memberVerificationStatus` default `NONE`
   - `Order.channel` default `RETAIL`
   - New tables empty
2. Run `prisma generate` and deploy app build that **does not yet enforce** new guards.

## Phase 2 — Backfill

1. **Admins**: for each `User` where `role = ADMIN`:
   - set `memberVerificationStatus = ADMIN_GRANTED`, `isAdminGranted = true`
   - insert `AdminGrantEvent` (`GRANT`, `reason = legacy_backfill`)
2. **Optional**: create `MemberVerificationProfile` rows for existing admins in `VERIFIED` state for audit completeness.
3. **Products**: optionally set `commodityType = 'RICE'` where category/slug suggests legacy rice SKUs.

## Phase 3 — Enforce in application layer

1. Owner-only actions: verify profile, grant/revoke admin — implemented in `MembershipVerificationService` + `OwnerService`.
2. Payment / payout paths: require `IdempotencyRecord` or `Payment.idempotencyKey` before side effects.
3. Marketplace: create `TradeContract` from `QuotationRequest` when negotiation advances.

## Phase 4 — Cleanup (optional)

1. Remove deprecated fields only after dual-read period.
2. Tighten DB constraints (e.g. CHECK that `isAdminGranted` implies `memberVerificationStatus` in allowed set) if desired — often kept in app layer for flexibility.

## Rollback

- Keep migrations forward-only; rollback = redeploy previous app + **do not** run destructive down migrations in prod.
- New columns nullable or defaulted so old binaries remain compatible during rollout.

# Domain Context: Agri omnichannel commerce

## Core concepts

- **Order**: Customer or B2B intent to purchase; states include `DRAFT`, `PENDING_PAYMENT`, `PAID`, … `COMPLETED`, `CANCELLED`. Each order has a **SalesChannel** (`RETAIL`, `WHOLESALE`, `MARKETPLACE_B2B`) for routing and reservation TTL.
- **Product / commodity**: Catalog SKU with optional **taxonomy** (`commodityType`, `grade`, `origin`, `harvestSeason`, `packagingSpec`) so the same engine serves rice, coffee, cashew, etc.
- **ChannelListing**: Per-channel visibility, MOQ, list price, SLA for the same SKU (retail vs wholesale vs marketplace).
- **Batch**: Physical lot in a warehouse; **FEFO** via `expiryDate`; optional `qualityProfile` JSON for commodity-specific QA.
- **Warehouse**: Inventory location with optional GPS for smart routing.
- **InventoryReservation**: Hold on batch quantity for an order (anti oversell).
- **TradeContract / TradeOrder**: Marketplace B2B negotiation spine, optionally linked from `QuotationRequest` to a fulfilled `Order`.
- **EscrowHold / DisputeCase / IdempotencyRecord / RiskSignalEvent**: Financial integrity, settlement holds, disputes, webhook idempotency, and risk telemetry.
- **Commission / Ledger / Credit**: Financial movements; ledger remains source of truth for balances.
- **MemberVerificationProfile**: Owner-only path to verify users and **grant platform ADMIN** (`PENDING_VERIFICATION` → `VERIFIED` → `ADMIN_GRANTED`), audited via `AdminGrantEvent`.

## Business rules

- **FEFO / FIFO**: Expiry-first allocation; otherwise oldest intake first.
- **Fulfillment locality**: Prefer nearest qualified warehouse to recipient.
- **Financial integrity**: Ledger + audit for money movement; payment webhooks must be **idempotent**.
- **Owner governance**: Only `OWNER` may verify membership and grant/revoke **granted** admins; day-to-day ops remain with `ADMIN`.

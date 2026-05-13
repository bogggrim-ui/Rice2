# Context Map: Rice2

This repo uses a **multi-context** documentation layout.

When working in an area, pick the closest matching context below and read its `CONTEXT.md` first (then relevant ADRs under `docs/adr/`).

## Contexts

### Core domain (business language)

- **Path**: `CONTEXT.md`
- **Use when**: reasoning about Orders, Batches, Warehouses, Reservations, Commission, Ledger, Smart Routing, Allocation Plans, **SalesChannel / ChannelListing**, **TradeContract / TradeOrder**, **Membership verification & AdminGrant**, Escrow/Dispute/Idempotency.

### Web app (Next.js / UI / API routes)

- **Path**: `src/CONTEXT.md`
- **Use when**: working in `src/app/**`, `src/components/**`, server actions, NextAuth, or API routes.

### Database (Prisma / schema / migrations)

- **Path**: `prisma/CONTEXT.md`
- **Use when**: editing `prisma/schema.prisma`, DB constraints, migrations, or data integrity rules.
- **Production deploy**: `docs/deploy-production.md`


# Context: Database (Prisma)

## What this context covers

- Prisma schema, relations, constraints, and data invariants.
- How database choices support the Core Domain rules (e.g. reservations, ledgers, commissions).

## Entry points

- Schema: `prisma/schema.prisma`
- Migrations: `prisma/migrations/` — apply with `npm run db:migrate:deploy`
- Production checklist: `docs/deploy-production.md`

## Conventions

- Prefer enforcing invariants at the database level where practical (constraints/uniques) and mirroring them in application code.
- When changing schema, consider data migration safety and backwards compatibility with deployed code.
- See [`docs/agri-platform-migration.md`](../docs/agri-platform-migration.md) for rollout phases (additive → backfill → enforce).


# Context: Database (Prisma)

## What this context covers

- Prisma schema, relations, constraints, and data invariants.
- How database choices support the Core Domain rules (e.g. reservations, ledgers, commissions).

## Entry points

- Schema: `prisma/schema.prisma`
- Prisma config: `prisma.config.ts`

## Conventions

- Prefer enforcing invariants at the database level where practical (constraints/uniques) and mirroring them in application code.
- When changing schema, consider data migration safety and backwards compatibility with deployed code.


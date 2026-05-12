<!--
  Draft PRD for GitHub issue (label: needs-triage).
  Create issue: gh issue create --title "PRD: Owner governance, KYC identity audit, and platform auth/data alignment" --body-file docs/agents/issue-draft-owner-governance-prd.md --label needs-triage
-->

## Problem Statement

Operators deploying Rice2 on Vercel with Supabase Postgres need a reliable **Owner** experience: secure entry to the Owner panel, trustworthy **Administrator** lifecycle management (create, suspend, password recovery, removal), and consistent **authentication** behavior between middleware and the application session. Separately, **KYC and identity governance** must not leak raw national ID numbers into audit logs, and **duplicate verified identity** checks must be enforceable against real audit data—not dead code paths.

Historically, gaps included: Owner session not always readable in Edge middleware when session cookie configuration diverged from the main auth handler; Owner bootstrap (seed) not always resetting credentials on re-run; admin password reset callable without role scoping; no first-class UI for admin password reset or deletion; Prisma product image shape drifting from Postgres array storage; and KYC audit entries that did not align with fraud detection queries.

## Solution

Treat **Owner** as a first-class governance persona with parity between Edge middleware and server auth configuration, a dedicated Owner sign-in surface with production-grade form layout, and **server actions** that enforce Owner-only access, ADMIN-only targets for password reset, transactional admin deletion with referential safety and a minimum-admin invariant, and clear operator feedback.

Treat **KYC** as privacy-aware: store audit fingerprints (HMAC-based) instead of raw identifiers on submission; on admin verification, write a structured **identity verified** audit event and block verification when fingerprints collide with another already-verified account (excluding the subject user).

Align **data model and tooling** with hosted Postgres: list-typed product imagery where the database expects arrays; seed scripts that upsert owner credentials deterministically; Prisma CLI configuration that loads environment variables predictably for migrate/seed workflows.

## User Stories

1. As a **system owner**, I want to sign in through a dedicated Owner portal page, so that I can distinguish Owner access from Admin/Customer flows.
2. As a **system owner**, I want my session to be recognized consistently after login when navigating Owner routes, so that I am not redirected incorrectly by middleware.
3. As a **system owner**, I want the Owner login form controls to be visually aligned (labels, icons, inputs), so that the portal feels trustworthy and readable.
4. As a **system owner**, I want to view a list of Administrators, so that I understand who has elevated access.
5. As a **system owner**, I want to create a new Administrator with a strong password policy, so that privileged accounts meet security baselines.
6. As a **system owner**, I want to suspend or re-activate an Administrator, so that I can respond to risk without immediately deleting accounts.
7. As a **system owner**, I want to **reset an Administrator password** with validation and forced password change on next login, so that I can recover access after compromise or onboarding mistakes.
8. As a **system owner**, I want password reset to apply **only** to Administrator accounts, so that I cannot accidentally reset non-admin users via the Owner panel actions.
9. As a **system owner**, I want to **delete** an Administrator account when appropriate, so that departed operators do not retain credentials.
10. As a **system owner**, I want deletion blocked when it would remove the last Administrator, so that the system never becomes un-administrable.
11. As a **system owner**, I want deletion to fail with a clear message when the Administrator still has related business records, so that I choose suspension or data cleanup instead of a destructive failure.
12. As a **system owner**, I want managed-user relationships cleared when deleting a manager Administrator, so that referential integrity does not block removal for organizational reasons.
13. As an **Administrator**, after an Owner resets my password, I want to be required to change my password on next sign-in, so that temporary credentials are not long-lived.
14. As a **platform engineer**, I want Owner bootstrap credentials to be reproducible via database seeding, so that staging and production can be initialized consistently.
15. As a **platform engineer**, I want seed upserts to refresh Owner password material when re-run, so that partially-created users can be repaired without manual SQL.
16. As a **customer or affiliate**, I want to submit KYC documents, so that I can become eligible for withdrawals after approval.
17. As a **customer or affiliate**, I want my national ID not stored in plaintext in KYC submission audit metadata, so that my privacy risk is reduced if audit tables are broadly accessible.
18. As an **Administrator**, I want to approve or reject KYC, so that compliance decisions are recorded.
19. As a **compliance-minded operator**, I want **duplicate verified identity** (same ID fingerprint or bank fingerprint) blocked across accounts, so that one person cannot verify twice under different identities.
20. As a **fraud analyst**, I want self-boosting heuristics to remain available, so that suspicious order clustering can still be flagged in audits.
21. As a **security reviewer**, I want NextAuth debug logging disabled in production by default, so that sensitive auth traces are not emitted broadly.
22. As a **security reviewer**, I want optional auth debug toggles for staging, so that incidents can be diagnosed without permanently enabling verbose logs.
23. As a **security reviewer**, I want the default sign-in callback not to blanket-allow all providers, so that future OAuth policies are not accidentally bypassed.
24. As a **developer**, I want Prisma JSON filters for audit metadata to match the database dialect expectations, so that fraud queries return correct results on Postgres.
25. As a **developer**, I want product image persistence to match the database column type, so that seeding and admin product flows do not fail with malformed literals.
26. As a **developer**, I want Prisma CLI to load environment variables for datasource URLs, so that `migrate` and related commands work in CI and local workflows without silent misconfiguration.
27. As a **Supabase operator**, I want to use pooled and direct Postgres URLs appropriately, so that serverless runtimes and migrations each use the right connection mode.
28. As a **Vercel operator**, I want environment variables documented for Auth, database, and optional identity-audit peppering, so that production deployments are repeatable.
29. As a **QA engineer**, I want automated tests for identity fingerprint normalization and hashing stability, so that regressions in duplicate detection inputs are caught early.
30. As a **product owner**, I want out-of-scope boundaries documented (e.g., full OAuth policy matrix, transactional email for new admins), so that delivery expectations stay realistic.

## Implementation Decisions

- **Owner governance surface**: Owner-only server actions gate every mutation; list and mutation paths revalidate the Owner admin route segment after changes.
- **Administrator password reset**: Return structured success or error results to the client instead of throwing for validation failures; enforce target role **Administrator** before update; hash passwords with the same library used elsewhere; set a flag requiring password change after reset.
- **Administrator deletion**: Use an interactive database transaction to first detach managed-user references, then delete the user row; enforce a minimum Administrator count; map foreign-key violations to a human-readable operational message recommending suspension instead of deletion.
- **Owner UI**: Introduce a small client component for per-row Administrator actions (reset panel with generate/copy pattern consistent with the “create admin” form; delete with confirmation) and compose it beside existing suspend/activate controls in the Owner admin table.
- **Authentication alignment**: Centralize session cookie naming and options in the Edge-safe auth configuration so middleware and route handlers read the same session token; keep database-bound providers and callbacks in the full auth module to avoid importing server-only dependencies into Edge middleware.
- **KYC audit privacy**: Replace raw national ID in submission audit payloads with a stable fingerprint derived from a secret pepper (configurable separately from auth secret); avoid logging reversible secrets in clear text.
- **Identity verification audit contract**: On successful KYC approval, emit a structured audit action carrying fingerprint fields that the fraud duplicate query expects; perform duplicate detection before committing verification state.
- **Fraud duplicate query**: Support optional bank fingerprint leg; exclude the current user entity identifier when searching prior verifications to allow legitimate re-review flows without false positives against self-history.
- **Schema alignment for imagery**: Represent multi-image storage as a list type in the ORM model where the database column is an array; update admin product mutations to pass list values rather than serialized JSON strings.
- **Seed robustness**: Upsert Owner user updates should refresh password and approval fields, not only partial columns, so reruns repair broken accounts.
- **Optional configuration**: Document optional environment toggles for auth debug and dedicated identity audit peppering to support rotation and staging diagnostics.

## Testing Decisions

- Prefer **behavioral** tests: given normalized inputs and a fixed pepper, fingerprint outputs are deterministic; given different normalized inputs, outputs differ.
- Unit-test the **identity fingerprinting** module in isolation (no database), because it is a deep, stable boundary with simple inputs and outputs.
- For **server actions**, prioritize integration tests in a future milestone if a test harness and database fixture strategy are adopted; until then, rely on manual verification scripts for Owner flows in staging (sign-in, reset password, delete non-last admin, verify KYC collision path).
- Prior art: the repository introduced Node’s test runner executed via the TypeScript runner for small unit tests where a full Jest/Vitest suite is not yet standardized.

## Out of Scope

- Full redesign of the Owner analytics dashboards or admin CRM features beyond Administrator governance.
- Automated email notifications to new Administrators (currently logged or stubbed in places).
- OAuth provider matrix, organization SSO, or step-up MFA for Owner sign-in.
- Database migration baselining strategy for long-lived production databases with drifted history (documented separately in Prisma workflows).
- Legal retention policies for audit logs and right-to-erasure workflows beyond technical fingerprinting.
- Mobile-native Owner applications.

## Further Notes

- Operator documentation should clarify that **Supabase** (or any Postgres host) does not require a special “Owner mode” toggle: correctness comes from environment variables, schema deployment, and seeding the Owner user with the intended role.
- After rotating authentication secrets in production, users should expect prior sessions to invalidate; communicate cookie/session clearing to reduce support noise.

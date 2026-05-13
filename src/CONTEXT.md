# Context: Web App (Next.js)

## What this context covers

- Next.js App Router under `src/app/**` (routes, layouts, server actions, API routes).
- Shared UI components under `src/components/**`.
- Auth, permissions, and request lifecycles as implemented in the web app.

## Entry points

- UI routes: `src/app/**/page.tsx`
- API routes: `src/app/api/**/route.ts`
- Server actions: `src/app/actions/**`
- Shared UI: `src/components/**`

## Conventions

- Prefer colocating route-specific components under the route folder.
- Keep cross-cutting UI primitives in `src/components/ui/**`.
- Owner governance UI: `src/app/(owner)/owner/verifications/**`; marketplace admin actions: `src/app/actions/marketplace.ts`.


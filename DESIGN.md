# Design System: Rice ERP System

**Project ID:** 6269165530598598300


## 1. Visual Theme & Atmosphere

The design system, titled **"Luminous Agronomy,"** centers on the creative north star of **"The Luminous Harvest."** It treats rice production—Vietnam's "White Gold"—with the prestige of a luxury editorial. The atmosphere is **technical yet elegant**, moving away from rigid, boxed-in SaaS layouts toward **Intentional Asymmetry** and **Tonal Depth**. It feels like a high-end command center: fluid, professional, and authoritative.

## 2. Color Palette & Roles

The system anchors in a deep, slate-obsidian foundation allowing agricultural and financial accents to "glow."

| Role | Name | Hex Code | Description |
| :--- | :--- | :--- | :--- |
| **Background** | Deep Slate Obsidian | `#0c1324` | The primary, light-absorbing foundation for the workspace. |
| **Primary** | White Gold Luster | `#fff6df` | Used for primary branding and high-emphasis labels. |
| **Primary Container** | Revenue Gold | `#ffd700` | The core "growing wealth" color. Used for financial metrics and key actions. |
| **Secondary** | Agricultural Vitality | `#88d982` | Represents fields and human partnership. Used for collaborator-related UI. |
| **Surface (Card)** | Muted Slate | `#191f31` | Used for cards and secondary navigation surfaces. |
| **Accent Glow** | Signature Gold Glow | `rgba(255, 215, 0, 0.15)` | Used for outer glows on hero revenue cards. |
| **Ghost Border** | Bronze Shadow | `rgba(77, 71, 50, 0.15)` | Used for subtle structural hints without hard borders. |


## 3. Typography Rules

A dual-font strategy balances editorial elegance with technical precise Vietnam character support.
* **Display & Headlines:** **Be Vietnam Pro**. Used for metrics (Total Harvest, Revenue) and section headers. High-end, sophisticated Vietnamese support.
* **Body & Labels:** **Manrope**. A modern sans-serif chosen for high legibility in tabular data and logistics logs.
* **Weights:** Use **Semi-Bold (600)** for card headers to create clear anchor points.


## 4. Component Stylings

* **Cards/Containers:** Fixed **16px corner radius (lg)**. Uses **Glassmorphism**: `surface_container` background with **60% opacity** and a **24px backdrop blur**. **No hard borders**; depth is achieved via background shifts and 32px diffused shadows (`#070d1f` at 40% opacity).
* **Buttons:**
    * *Primary:* Background `Revenue Gold (#ffd700)`, Label `Deep Slate (#3a3000)`. Applies a subtle horizontal gradient and a slight outer glow on hover.
    * *Secondary:* Background `Deep Forest (#005b14)`, Label `Agricultural Green (#81d27c)`.
* **Inputs/Forms:** Uses **"Understated Elegance."** Background fill is `surface_container_highest (#2e3447)`. On focus, the border transitions to a 40% opacity gold with a 4px soft glow.
* **Chips:** Pill-shaped (9999px radius) to contrast against card corners. Uses a 15% opacity fill of the status color with a high-contrast label.


## 5. Layout Principles

* **Nested Physicality:** Stacking layers (`Base -> Section -> Card -> Overlay`) to imply 3D space.
* **Breath & Space:** Prioritize whitespace over dividers. Use at least 12px vertical padding between list items instead of lines.
* **Asymmetry:** Use intentional shifts (e.g., wide graphs next to narrow status lists) to create a dynamic, modern editorial feel.


## 6. Implementation tokens (CSS)

Runtime styling is driven by variables in [`src/app/globals.css`](src/app/globals.css). Use these instead of raw hex in new UI so Owner (light), Marketplace (light), and Agency/Partner (dark shell) stay consistent.

| DESIGN intent | CSS variable(s) |
| :--- | :--- |
| Body / page canvas (light) | `--color-bg-primary`, `--color-surface`, `--color-surface-muted` |
| Primary text / headings | `--color-text-primary`, `--color-text-secondary`, `--color-text-muted`, `--color-label-soft` |
| Success / danger / warning / info | `--color-success`, `--color-danger`, `--color-warning`, `--color-info` |
| Status pills / table badges | `--badge-*-bg`, `--badge-*-fg`, `--badge-*-border`; utilities `.badge-success`, `.badge-danger`, `.badge-warning`, `.badge-neutral` |
| Gold CTAs and wholesale accents | `--portal-accent`, `--portal-accent-deep`, `--color-gold-wholesale` (defaults on `:root`; Agency/Partner rebind inside `.agency-theme` / `.partner-theme`) |
| Dark Agency/Partner shell | `--portal-canvas`, `--portal-glass`, `--portal-text`, `--portal-accent`, … (scoped on `.agency-theme`, `.partner-theme`) |
| Owner dashboard overrides | `.owner-theme` resets text/surface tokens for slate + amber; see [`src/app/owner.css`](src/app/owner.css) |
| Marketplace slate / indigo accents | `--color-slate-800`, `--color-slate-900`, `--color-indigo`, `--color-indigo-surface`, `--color-indigo-border` |
| Auth / owner-login dark canvas | `--auth-canvas-slate`, `--auth-login-glow-indigo`, `--auth-login-glow-emerald` |

Charts and focus rings should prefer `--chart-series-primary`, `--chart-series-secondary`, and semantic status colors rather than one-off greens.

## 7. Multi-surface layout (where tokens apply)

| Surface | Typical routes | Theme / CSS entry |
| :--- | :--- | :--- |
| **Marketing / landing** | `/`, `/about`, `/products`, … | Light split layout — [`src/app/landing.css`](src/app/landing.css); body tokens from `:root` in [`src/app/globals.css`](src/app/globals.css). |
| **Public app shell** | Most pages under root layout | [`PublicNavbar`](src/components/layout/PublicNavbar.tsx) ẩn trên `/`, `/account`, `/login`, `/register`, các portal `/admin`, `/agency`, `/partner`, `/owner`, … |
| **Account & auth** | `/account`, `/login`, `/logout` | Light “premium card” (`account.css`); session qua **Auth.js**; CTA trên `/` phụ thuộc `auth()` (xem [`rice.md`](rice.md) §16). |
| **Admin** | `/admin/*` | Corporate / analytics dense UI; middleware bảo vệ role `ADMIN`. |
| **Agency / Partner** | `/agency/*`, `/partner/*` | **`.agency-theme`**, **`.partner-theme`** — dark portal shell; gold accent token `--portal-accent`. |
| **Owner** | `/owner/*` | **`.owner-theme`** — slate + amber; layout `export const dynamic = "force-dynamic"` vì dùng `headers()` / session. |

**Typography thực tế:** landing và dashboard sáng dùng **Inter** + **Manrope** (Google Fonts trong `globals.css`). Bảng màu “Luminous Agronomy” ở §2 là **north star** cho portal tối và hero; luôn map về biến CSS khi viết UI mới.

## 8. Related docs

- **Vận hành & vai trò:** [`USER_GUIDE.md`](USER_GUIDE.md)  
- **Kiến trúc & domain:** [`rice.md`](rice.md), [`CONTEXT-MAP.md`](CONTEXT-MAP.md)
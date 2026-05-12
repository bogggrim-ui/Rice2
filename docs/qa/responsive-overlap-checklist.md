# Responsive Overlap Checklist

## Viewports
- 360x800 (small mobile)
- 768x1024 (tablet portrait)
- 1024x768 (tablet landscape / small desktop)
- 1280x800 (desktop)
- 1440x900 (wide desktop)

## Priority Routes
- `/admin` (dashboard map and action cards)
- `/admin/users/approvals` (approval cards and table regions)
- `/agency/dashboard` and `/agency/partners` (sticky header and mobile menu overlay)
- `/partner/dashboard` and `/partner/network` (sticky header and content stacking)
- `/partner` (public landing hero with floating cards)
- `/stories` and `/marketplace` (public card grids and image overlays)

## Verification Steps
1. Resize to each viewport and verify no text, card, chip, or button overlaps another interactive block.
2. Open every sticky header/menu/modal and confirm layering order:
   - base content < sticky header < page overlay < modal.
3. Check all grid blocks for horizontal overflow; no clipped content or forced overlap.
4. Check hero/CTA sections for large typography wrapping without colliding into surrounding cards.
5. Validate modals on mobile: full content scrolls vertically without controls overlapping fields.

## Regression Rule
- New `position: absolute|fixed|sticky` UI blocks must use layer tokens in `src/app/globals.css`.
- Avoid hardcoded z-index values when a semantic layer token exists.

## Admin dashboard (`/admin`) — post-fix checks
- Confirm KPI row, map panel, and quick-action row do not overlap when idle and on hover.
- Confirm only one logical page scroll; viewport scrollbars should stay hidden (html/body rules).
- Optional stronger glass: add class `card-premium--glass` on specific cards only.

# Balagh Design System

Centralized theme for the React + Tailwind v4 frontend. Colors are defined once and consumed via CSS variables, Tailwind utilities, and semantic class compositions.

## Token sources

| File | Purpose |
|------|---------|
| `src/theme/tokens.css` | CSS variables for light (`:root`) and dark (`.dark`) |
| `src/index.css` | `@theme inline` maps tokens to Tailwind (`bg-primary`, `text-text-main`, etc.) |
| `src/theme/colors.ts` | JS palette for charts (Recharts) |
| `src/theme/classes.ts` | Semantic UI class strings (buttons, cards, tables, nav) |

## Brand palette (fixed)

- Primary `#7C3AED`, hover `#6D28D9`
- Secondary `#9333EA`, accent `#A855F7`
- Success `#22C55E`, warning `#F59E0B`, error `#EF4444`

Dark surfaces: main `#0F172A`, secondary `#111827`, surface `#1E293B`, border `#334155`.

## Theme toggle

- `ThemeToggle` dispatches `toggleTheme()` in `uiSlice`
- Persisted as `sisms_theme` in `localStorage` (`light` | `dark`)
- `html.dark` class drives Tailwind `dark:` variant and token overrides
- Inline script in `index.html` applies saved theme before paint

## Usage

Prefer semantic classes from `theme/classes.ts` or UI primitives in `components/ui/`:

```tsx
import { btnPrimary, cardPadding, pageTitle } from "../theme/classes";
import { Button, Input, Label, Card, Alert } from "../components/ui";
```

Do not use raw hex colors or `slate-*` / `indigo-*` utilities in feature components.

## Charts

Use `palette` and `incidentStatusColors` from `theme/colors.ts` for Recharts fills and strokes.

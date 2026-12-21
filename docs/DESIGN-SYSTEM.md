# Global Arabic Academy — TS-006 Design System

Direction: **Premium Global EdTech — Modern Academic — Elegant Minimalism**

## 1. Color Tokens (`src/index.css`)
| Role | Token | Hex |
| --- | --- | --- |
| Primary Navy | `--color-academy-navy` | `#14243A` |
| Navy Hover / Depth | `--color-academy-navy-light` | `#1E324E` |
| Primary Green | `--color-academy-emerald` | `#167C70` |
| Secondary Green | `--color-academy-emerald-light` | `#239889` |
| Warm Background | `--color-academy-canvas` | `#F7F7F3` |
| Card Surface | `--color-academy-surface` | `#FFFFFF` |
| Muted Surface | `--color-academy-surface-muted` | `#EFEFE9` |
| Hairline Border | `--color-academy-border` | `#E6E9EC` |
| Primary Text | `--color-academy-ink` | `#192638` |
| Secondary Text | `--color-academy-subtle` | `#697586` |
| Muted Gold Accent | `--color-academy-gold` | `#B48A3E` |
| Success | `--color-academy-success` | `#21865A` |
| Warning | `--color-academy-warning` | `#D69A36` |
| Error | `--color-academy-error` | `#C84C4C` |
| Info | `--color-academy-info` | `#3977B7` |

Usage follows the **60-30-10** rule: ~60% warm neutral canvas, ~30% structured white surfaces & hairline borders, ~10% navy/green/gold focal accents. Semantic states always pair color with an explicit icon and text label (never hue alone).

## 2. Typography
- **Latin UI & Display**: `Plus Jakarta Sans` (`400`, `500`, `600`, `700`)
- **Arabic UI & Content**: `IBM Plex Sans Arabic` (`400`, `500`, `600`, `700`) with `.font-arabic-content` (`direction: rtl; unicode-bidi: isolate;`)
- **Tabular Figures / Codes**: `IBM Plex Mono` (`400`, `500`, `600`, `700`) with `.tabular-nums`
- Headlines use `text-wrap: balance` to prevent orphan trailing words.

## 3. Spacing, Radius & Elevation
- **Scale**: 4 / 8 / 12 / 16 / 24 / 32 / 40 / 48 / 64 / 80px.
- **Border Radius**:
  - Buttons, inputs, selects: `10px`
  - Standard cards & table containers: `16px`
  - Modals & major overlays: `20px`
- **Shadows**: Soft layered shadows tinted with navy (`#14243A`) at low opacity (`--shadow-soft`, `--shadow-card`, `--shadow-overlay`). Single-elevation depth — avoid nested bordered cards inside cards.

## 4. Reusable Components (`src/components/ui/`)
- `AcademyUI.tsx`: `ToastProvider`, `useToast`, `Button`, `ProgressBar`, `EmptyState`, `SkeletonRows`, `Modal` (Escape key + backdrop close), `LanguageToggle`, `ArabicAudioButton`, `AcademyLogoMark`, `formatUtcForTimezone`.
- `FormPrimitives.tsx`: `Card`, `StatStrip` (unified single-surface metric strip), `StatusText`, `Alert`, `FieldLabel`, `Input`, `Select`, `Textarea`, `Switch`, `Tabs`, `Drawer`, `Avatar`, `Breadcrumb`, `LoadingState`, `ErrorState`, `SkeletonCard`.
- `DataTable.tsx`: Searchable, filterable, sortable, paginated data grid with automatic responsive mobile card view below `768px`.

## 5. Layout, RTL & Motion Rules
- **Logical CSS**: Prefer `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`, and `rtl:rotate-180` on directional arrows/chevrons.
- **Motion**: `150–220ms` compositor-only animations (`transform`, `opacity`) respecting `prefers-reduced-motion`.
- **Accessibility**: WCAG 2.2 AA contrast, global `:focus-visible` emerald outline, touch targets ≥ `40px` desktop / `44px` mobile where critical, Escape-to-close dialogs and drawers.
- **Zero-Pill Metadata**: Informational metadata renders as clean unboxed text separated by `·` rather than floating capsule badges.

# TS-007 Design System Extension

Builds directly on `docs/DESIGN-SYSTEM.md` (TS-006) without duplicating tokens or replacing existing Tailwind v4 primitives.

## 1. Visual Identity & Color Hierarchy
| Role | Token | Hex | Usage |
| --- | --- | --- | --- |
| Primary Anchor | `academy-navy` | `#14243A` | Headings, dominant hero learning card, structural band, active sidebar tab |
| Primary Action | `academy-emerald` | `#167C70` | Primary CTAs, active progress, selected lesson options |
| Secondary Accent | `academy-emerald-light` | `#239889` | Supporting accents and logo mark detail |
| Prestige / Milestone | `academy-gold` | `#B48A3E` | CEFR certificates, subtle highlights on navy surfaces |
| Calm Canvas (60%) | `academy-canvas` | `#F7F7F3` | Page backdrop, nested subtle study containers |
| Card Surface (30%) | `academy-surface` | `#FFFFFF` | Cards, tables, forms, modals |
| Hairline Border | `academy-border` | `#E6E9EC` | 1px card boundaries and horizontal dividers |
| Semantic States | `success`, `warning`, `error`, `info` | `#21865A`, `#D69A36`, `#C84C4C`, `#3977B7` | Always paired with icon + text label |

## 2. Typography Hierarchy (2+1 Rule)
- **Arabic UI & Content**: `IBM Plex Sans Arabic` (clean editorial readability, generous `leading-[2]`–`leading-[2.2]` for vowelized passages)
- **Latin UI & Display**: `Plus Jakarta Sans` (`clamp(2rem, 3.6vw, 3.15rem)` Hero, `24–32px` H2, `16–20px` H3, `14–16px` Body, `12–13px` Caption/Label)
- **Tabular Numerals**: `IBM Plex Mono` (`font-mono tabular-nums`) strictly for CEFR codes, prices, counts, dates, and invoice numbers

## 3. Unified Catalog & Learning Components (`src/components/ui/CatalogCards.tsx`)
Distinguishes content levels visually and semantically without badge clutter:
- **`ProgramCard`**: Full academic program (editorial 16:10 image, quiet track/CEFR metadata kicker, title, description, duration + USD price footer, Details & Placement actions).
- **`CourseCard`**: Level/course unit inside a program (CEFR code + version + hours, progress bar, expandable/clickable lesson list).
- **`TeacherCard`**: Academy-assigned certified educator (`Avatar` portrait, role title, concise bio, qualification, languages, CEFR levels, age groups, clear "Academy-assigned" note).
- **`LearningPathStep`**: Connected vertical learning milestone node (completed / current / upcoming state with explicit icon + text, never hue-only).

## 4. Domain-Specific Blueprint Modules
- **`ProgramDetailsView`** (`src/components/public/ProgramDetailsView.tsx`): Standalone Coursera-style syllabus & outcomes view driven by real `Program`, `Course`, `Lesson`, and `PublicTeacher` data.
- **`VocabularyReviewModal`** (`src/components/learning/VocabularyReviewModal.tsx`): Calm Duolingo-style flashcard review drawing real `SEED_VOCABULARY` items with audio pronunciation and flip-to-reveal meaning & example sentence.
- **Lesson Continuity**: `LessonPlayer` supports Previous/Next lesson navigation, step progress bar, and local browser study notes (`localStorage`).

## 5. Signature Restraint Rules
- Zero static pill badges (metadata rendered inline with `·`).
- Zero thick left accent borders (`border-l-4`).
- Zero decorative pulsing dots (`animate-pulse` reserved solely for skeletons).
- Zero fabricated stats, ratings, or testimonials.
- Strict logical RTL CSS (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`).
- Smooth compositor-only transitions (`transform`, `opacity`) honoring `prefers-reduced-motion`.

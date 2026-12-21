# Project Status — Global Arabic Academy (v1.2 / TS-006 + TS-007)

- **Active Track**: Modern Standard Arabic (MSA) for Kids & Adults (`Pre-A1`–`C2`).
- **Default UI Language**: English (`LTR`) with live Arabic (`RTL`) switcher.
- **Visual Identity (TS-006 + TS-007)**:
  - Primary Navy: `#14243A` (`--color-academy-navy`) · Light `#1E324E`
  - Primary Green: `#167C70` (`--color-academy-emerald`) · Secondary `#239889` · Hover `#12665C`
  - Muted Gold: `#B48A3E` (`--color-academy-gold`) · Soft `#F7F1E3`
  - Warm Canvas: `#F7F7F3` · Surface `#FFFFFF` · Surface Muted `#EFEFE9`
  - Ink `#192638` · Muted `#526071` · Subtle `#697586` · Border `#E6E9EC`
- **Shared Design System**:
  - `src/index.css` (Tailwind v4 `@theme` tokens, soft navy-tinted elevation, focus rings, reduced-motion, RTL drawer animations)
  - `src/components/ui/AcademyUI.tsx` (`ToastProvider`, `Button`, `ProgressBar`, `EmptyState`, `SkeletonRows`, `Modal`, `LanguageToggle`, `ArabicAudioButton`, `AcademyLogoMark`)
  - `src/components/ui/FormPrimitives.tsx` (`Card`, `StatStrip`, `StatusText`, `Alert`, `FieldLabel`, `Input`, `Select`, `Textarea`, `Switch`, `Tabs`, `Drawer`, `Avatar`, `Breadcrumb`, `LoadingState`, `ErrorState`, `SkeletonCard`)
  - `src/components/ui/DataTable.tsx` (searchable, filterable, sortable, paginated table with automatic mobile card view)
  - `src/components/ui/CatalogCards.tsx` (`ProgramCard`, `CourseCard`, `TeacherCard`, `LearningPathStep`)
- **Live Persistence**: Cloud Firestore Enterprise (`ai-studio-d01d72de-f9f0-49ea-8a25-c876bd308864`) + Firebase Authentication (Google Sign-In) with hardened security rules deployed in `firestore.rules` (unchanged by TS-006/TS-007).
- **External Integrations**: Isolated Sandbox Adapters (`VideoProvider`, `PaymentProvider`, `EmailProvider`, `StorageProvider`).

## Implemented & Upgraded Modules (TS-006 + TS-007 Complete)
1. **Public Website & Program Details** — Editorial split Hero, interactive Program Discovery filters (age `Tabs`, CEFR `Select`, search), standalone `ProgramDetailsView` with real syllabus accordion & matched academy-assigned teachers, 6-step student journey (`01`–`06`), factual 4-pillar **Why Our Academy**, free lesson previews, pricing tiers, certificate verifier, FAQ accordion, multi-column academic footer, mobile `Drawer` menu.
2. **Interactive Placement Test** — Assessment studio with tactile option cards, Arabic stimulus audio button, and result summary (`placement_attempts`).
3. **Progressive Onboarding** — Visual 2-step stepper for adult vs parent-linked child profiles with consent capture.
4. **Student Portal** — Dominant navy Continue Learning hero with program context and progress bar, `StatStrip`, **Today's Learning** checklist, `VocabularyReviewModal` flashcard review (`SEED_VOCABULARY`), device-local personal weekly study goal, visual `LearningPathStep` timeline, `CourseCard` curriculum tab, educator `Avatar` + pre-class prep cues + separated `lessonSummary` and `recommendations` in Live Classes, adult-only Sandbox checkout with `DataTable` orders, notifications, support, mobile bottom nav.
5. **Lesson Player & Classroom** — Context header with lesson position, 3-stage study/practice/completed progress indicator, collapsible device-local **Personal Study Notes**, Previous/Next lesson navigation with clean state reset, Arabic audio, 5+ interactive evaluators, deep-navy `SandboxClassroomModal`.
6. **Parent Portal** — Visual `Avatar` Child Switcher, `StatStrip`, educator `Avatar` with separated `lessonSummary` and `recommendations` in Attendance & Reports, accessible `Switch` consent controls, `DataTable` family orders.
7. **Teacher Portal** — `StatStrip`, conditional **Needs Your Action** queue (unmarked confirmed sessions & submitted assignments), `Avatar` student cards, schedule/grading workspace, structured multi-field Lesson Report Modal serialized cleanly into existing `lessonSummary` and `recommendations` fields.
8. **Admin & Academic Portal** — Contextual `headerAction` catalog initializer, `StatStrip`, real data-driven role & support-ticket distribution bars, searchable/filterable `DataTable` views for curriculum, users/roles, certificates, and audit logs, tabbed support queue, unified modals.
9. **Finance Manager Portal** — Isolated sandbox `Alert`, `StatStrip`, responsive `DataTable` for orders (with Refund & Revoke) and entitlements, structured plan & coupon card grids.

## Documentation
- `docs/TS-006-AUDIT.md` & `docs/DESIGN-SYSTEM.md` & `docs/TS-006-VISUAL-QA.md` — TS-006 baseline design system & audit.
- `docs/TS-007-AUDIT.md` — Benchmark gap audit vs Coursera/Cambly/Duolingo patterns.
- `docs/TS-007-DESIGN-SYSTEM.md` — TS-007 catalog primitives & domain blueprint specifications.
- `docs/TS-007-VISUAL-QA.md` — Automated build/lint/RTL/anti-pattern verification and manual preview QA checklist.

# TS-006 Phase 0 — Frontend UI/UX Audit

Date: 2026-12-21
Target: **Global Arabic Academy** (`React 19 + Vite 8.3 + Tailwind CSS v4.3 + TypeScript 7.0 + Firebase`)

## 1. Current Architecture Summary
- **Entry & Routing**: `/index.html`, `/src/main.tsx`, `/src/App.tsx` (state-based portal router preserving `user && account` auth guards).
- **Styling**: Tailwind CSS v4 (`@import "tailwindcss";`) in `/src/index.css` with `@theme` custom tokens.
- **Typography**: Google Fonts already linked in `/index.html` (`Plus Jakarta Sans`, `IBM Plex Sans Arabic`, `IBM Plex Mono`).
- **Icons**: `lucide-react` (`^0.546.0`).
- **Bespoke Assets** (`/src/assets/images/`, reused with `referrerPolicy="no-referrer"`):
  - `hero_arabic_academy_1797878303429.jpg` (16:9)
  - `kids_arabic_learning_1797878302525.jpg` (4:3 — requires `object-top` framing)
  - `adults_msa_program_1797878303857.jpg` (4:3)
  - `live_classroom_preview_1797878304728.jpg` (16:9)
  - `teacher_portrait_lead_1797878304864.jpg` (1:1)

## 2. Protected Backend & Logic (MUST NOT BREAK)
- `/firebase-applet-config.json`, `/firebase-blueprint.json`, `/firestore.rules`, `/DRAFT_firestore.rules`
- `/src/lib/firebase.ts`, `/src/lib/permissions.ts`, `/src/lib/adapters.ts`
- `/src/services/academyService.ts` (all Firestore CRUD, `runTransaction` signup, sandbox checkout, booking conflict checks, admin catalog seed)
- `/src/components/auth/AuthContext.tsx` (deduplicated account loading via `inFlightRef`)
- `/src/types/academy.ts`, `/src/data/seedCatalog.ts`, `/src/i18n/I18nContext.tsx`
- Security guards in all 5 portals: `if (!auth.currentUser || auth.currentUser.uid !== account.uid)` inside `loadData()`.

## 3. Current Pages & Key Components
| Area | File | Current State & Redesign Opportunity |
| --- | --- | --- |
| Shared UI | `src/components/ui/AcademyUI.tsx` | Basic primitives only (Button, Modal, ProgressBar, EmptyState, Toast, SkeletonRows, LanguageToggle, ArabicAudioButton, AcademyLogoMark). Missing reusable Card, Form controls, Tabs, Drawer, DataTable, Pagination, Breadcrumb, Avatar, Alert, ErrorState, LoadingState, StatStrip. |
| Shell | `src/components/layout/PortalShell.tsx` | Clean sidebar & mobile header, but lacks mobile slide-over Drawer menu, top desktop contextual breadcrumb/action bar, section grouping in sidebar, and visual portal polish. |
| Public Site | `src/pages/public/PublicLandingPage.tsx` | Uses cooler canvas `#F7F9FB` and older emerald `#0F766E`. Hero lacks balanced mobile menu Drawer, editorial depth, structured curriculum preview strip, bottom conversion band, and richer footer structure. |
| Placement | `src/pages/public/PlacementTestPage.tsx` | Functional step flow; needs calmer visual stepper, elevated stimulus card, clearer result breakdown & keyboard focus styling. |
| Onboarding | `src/pages/portals/OnboardingPage.tsx` | Functional 2-step flow; needs cohesive design system inputs, clear visual stepper, stronger adult vs child-safe choice cards. |
| Student | `src/pages/portals/StudentPortal.tsx` | Working baseline; uses 4 separate KPI boxes instead of a unified metric strip. Curriculum, Live Classes, Assignments, Progress, Billing, Notifications, Support can be significantly elevated visually with clearer hierarchy. |
| Learning | `src/components/learning/LessonPlayer.tsx` | Solid study/practice tabs; needs reading-first typography comfort, refined flashcards, clearer answer feedback states, activity progress bar, and cleaner bottom navigation. |
| Classroom | `src/components/classroom/SandboxClassroomModal.tsx` | Functional whiteboard + notes; needs sleeker dark-navy classroom frame, clearer participant tiles, refined toolbar, and responsive mobile layout. |
| Parent | `src/pages/portals/ParentPortal.tsx` | Functional; needs prominent visual Child Switcher with avatars, unified child summary strip, structured teacher lesson report parsing, and clean Safety & Consent switch controls. |
| Teacher | `src/pages/portals/TeacherPortal.tsx` | Functional; Lesson Report modal only has 3 plain inputs. Can be upgraded to a **structured multi-field Lesson Report form** (attendance, topic, skills covered, new vocabulary, errors/notes, engagement, homework, recommendations) serialized cleanly into the existing `lessonSummary` and `recommendations` Firestore fields (zero schema/rules changes!). |
| Admin | `src/pages/portals/AdminPortal.tsx` | Raw HTML tables without search, filter, sort, pagination, or mobile card view. Overview lacks real visual distribution bars derived strictly from fetched counts. |
| Finance | `src/pages/portals/FinancePortal.tsx` | Raw HTML tables without search/filter/pagination/mobile fallback; needs clearer financial hierarchy and Sandbox labeling. |

## 4. Palette & Token Gaps Identified
- Current canvas `#F7F9FB` → Update to TS-006 Warm Academic Background `#F7F7F3`.
- Current navy `#14243B` → Update to TS-006 Primary Navy `#14243A`.
- Current primary green `#0F766E` → Update to TS-006 Primary Green `#167C70` + Secondary Green `#239889`.
- Current ink/muted/border → Align strictly to `#192638` (Primary Text), `#697586` (Secondary Text), `#E6E9EC` (Border).
- Semantic tokens missing → Add `#21865A` (Success), `#D69A36` (Warning), `#C84C4C` (Error), `#3977B7` (Info).
- Preserve subtle Muted Gold `#B48A3E` for academic seal/certificate accents.

## 5. UX, Accessibility & Responsive Findings
- Public header lacks a mobile navigation Drawer (nav links hide below `md` with no mobile toggle).
- Admin/Finance tables rely solely on `overflow-x-auto` without responsive card fallback or pagination for narrow `360–430px` screens.
- Inputs/selects/textareas repeat inline Tailwind strings across pages with inconsistent focus rings (`focus-visible`).
- Some uppercase micro-labels (`text-[10px] uppercase`) and plain status strings should be refined to calm sentence/title case with semantic icons and text (never color alone).
- All interactive controls must preserve single-line labels (`whitespace-nowrap`), touch targets ≥ 40px (44px mobile), and logical RTL CSS (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`).

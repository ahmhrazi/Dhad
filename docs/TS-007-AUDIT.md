# TS-007 Existing UI Audit

## Scope & Actual Project Structure
Inspected live codebase across:
- **Public & Onboarding**: `src/pages/public/PublicLandingPage.tsx`, `src/pages/public/PlacementTestPage.tsx`, `src/pages/portals/OnboardingPage.tsx`
- **Role Portals**: `src/pages/portals/StudentPortal.tsx`, `src/pages/portals/TeacherPortal.tsx`, `src/pages/portals/ParentPortal.tsx`, `src/pages/portals/AdminPortal.tsx`, `src/pages/portals/FinancePortal.tsx`
- **Learning & Live Studio**: `src/components/learning/LessonPlayer.tsx`, `src/components/classroom/SandboxClassroomModal.tsx`
- **Layout & Shared UI**: `src/components/layout/PortalShell.tsx`, `src/components/ui/AcademyUI.tsx`, `src/components/ui/FormPrimitives.tsx`, `src/components/ui/DataTable.tsx`
- **Data & Contracts (Preserved Untouched)**: `src/types/academy.ts`, `src/data/seedCatalog.ts`, `src/services/academyService.ts`, `src/lib/firebase.ts`, `src/lib/permissions.ts`, `src/lib/adapters.ts`, `firestore.rules`, `firebase-blueprint.json`

## Baseline Strengths (From TS-006)
- Unified color tokens (`#14243A` Navy, `#167C70` Primary Green, `#239889` Secondary Green, `#F7F7F3` Warm Canvas, `#FFFFFF` Surface, `#B48A3E` Muted Gold).
- Typography pairing (`IBM Plex Sans Arabic`, `Plus Jakarta Sans`, `IBM Plex Mono` with `tabular-nums`).
- Zero thick left borders, zero decorative pulsing dots, zero physical LTR-only CSS utilities (`ml-`/`mr-`/`pl-`/`pr-`/`text-left`/`text-right`).
- Responsive `PortalShell` with mobile `Drawer`, student bottom navigation, and `DataTable` automatic mobile card layout.
- Clean `auth.currentUser` guards across all five portals and strict child-safety separation.

## Identified Gaps vs. TS-007 Global Benchmarks

### 1. Coursera — Academic Discovery & Program Details
- **Gap**: Public homepage lists programs directly without interactive filtering (age group, level, search) or a standalone Program Details view.
- **Gap**: Program, Course, Lesson, and Teacher cards are rendered inline inside page components rather than unified, semantically distinct catalog primitives.
- **Plan**: Create `src/components/ui/CatalogCards.tsx` (`ProgramCard`, `CourseCard`, `TeacherCard`, `LearningPathStep`) and `src/components/public/ProgramDetailsView.tsx` powered strictly by real `programs`, `courses`, `lessons`, and `teachers` records.

### 2. Cambly — Human Learning & Live Session Continuity
- **Gap**: Live class cards show booking time, teacher name, and report text, but lack clear pre-class preparation cues and separated display of teacher recommendations (`recommendations` field is already stored in Firestore!).
- **Gap**: Public teacher cards should emphasize academy assignment (vetted educators assigned by the academy, not an open marketplace), languages taught, age groups, and CEFR coverage.
- **Gap**: Teacher dashboard lacks a concise "Today's Action Queue" distinguishing items needing immediate action (unmarked/pending reports, submitted assignments).
- **Plan**: Enrich `TeacherCard`, separate pre-class prep + post-class summary + recommendations in `StudentPortal` and `ParentPortal`, and add an actionable summary focus strip inside `TeacherPortal`.

### 3. Duolingo — Visual Learning Path & Calm Motivation
- **Gap**: Student dashboard lacks a "Today's Learning" checklist, a visual lesson progression path, a calm weekly study goal tracker, and a quick vocabulary flashcard review between lessons.
- **Gap**: `LessonPlayer` lacks Previous/Next lesson navigation across the curriculum, a calm step indicator, and personal study notes.
- **Plan**: Add Today's Learning task list (derived solely from real uncompleted lessons, pending assignments, upcoming classes, and real `SEED_VOCABULARY` cards), visual Learning Path timeline, local-only weekly goal preference, `VocabularyReviewModal`, and Previous/Next + local lesson scratchpad inside `LessonPlayer`.

### 4. Public Website Blueprint (`§5.1`)
- **Gap**: Methodology currently shows 4 steps instead of the full 6-step student journey (`Place & Goal`, `Choose Program`, `Self-Paced Study`, `Practice & Feedback`, `Live Sessions`, `Track Progress`).
- **Gap**: Missing a factual **Why Our Academy** section highlighting verified platform strengths without fabricated statistics or fake testimonials.
- **Gap**: Footer can be upgraded to an organized multi-column academic footer containing only real links, policies, language switcher, and copyright.
- **Note**: No verified student testimonials exist in the database, so **no fake testimonials** will be added (strict TS-007 `Data Integrity` rule).

## Functions & Contracts Explicitly Preserved
- Google Sign-In & Firebase Auth (`AuthContext.tsx`)
- Firestore security rules, schema, and `auth.currentUser` guards
- Placement test submission (`placement_attempts`)
- Course enrollment & lesson progress grading (`recordLessonProgress`, 60% threshold)
- Live booking conflict prevention & Sandbox Virtual Classroom
- Assignment submission, grading & structured teacher lesson reports
- Sandbox Checkout, coupon validation, refunds & entitlement revocation
- Admin catalog seeding, user role assignment, certificate issuance, ticket triage, audit trail

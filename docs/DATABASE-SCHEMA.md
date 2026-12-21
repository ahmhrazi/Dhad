# Database Schema & Security Architecture

Live runtime storage uses **Cloud Firestore Enterprise** governed by `/firebase-blueprint.json` and `/firestore.rules`.

## Collections
- `/users/{userId}` — Private authenticated profile, role, timezone, language, onboarding state (owner/admin only).
- `/admins/{adminUid}` — Trusted admin allowlist.
- `/students/{studentId}` — Separated academic student records with child-parent linkage & consent flags.
- `/programs/{programId}`, `/courses/{courseId}`, `/lessons/{lessonId}` — Versioned MSA catalog.
- `/public_teachers/{teacherId}` — Non-PII public educator directory.
- `/enrollments/{enrollmentId}` — Pinned to `curriculumVersion`.
- `/lesson_progress/{progressId}` — Activity score & completion tracking (lessons complete only after passing activities).
- `/assignments/{assignmentId}` — Assigned -> Submitted -> Graded lifecycle.
- `/bookings/{bookingId}` — UTC-stored 1-to-1 and group live classes with attendance & post-lesson reports.
- `/plans/{planId}`, `/orders/{orderId}`, `/entitlements/{entitlementId}` — Decoupled commercial model verified against paid orders.
- `/notifications/{notificationId}` — Per-user in-app notifications.
- `/public_certificates/{verificationCode}` — Minimal non-PII public verification registry.
- `/audit_logs/{logId}` — Immutable admin audit trail.
- `/placement_attempts/{attemptId}` — CEFR diagnostic attempts.
- `/support_tickets/{ticketId}` — Scoped support inquiries.

## Future Relational Migration Path
All entities maintain explicit string IDs, UTC ISO timestamps, normalized foreign-key IDs (`studentUid`, `teacherUid`, `programId`, `courseId`, `orderId`), and strict Zod schemas in `src/types/academy.ts`, enabling clean 1:1 mapping to PostgreSQL/Drizzle if deployed outside this environment.

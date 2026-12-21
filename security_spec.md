# Security Specification — Global Arabic Academy (Phase 0 TDD)

## 1. Core Data Invariants
1. **No Self-Privilege Escalation**: A newly created `users/{uid}` document cannot assign `admin`, `super_admin`, `finance_manager`, `academic_manager`, `academic_supervisor`, `teacher`, `content_manager`, or `support_agent`. Only `student` or `parent` roles are allowed on self-registration.
2. **PII Isolation**: User emails, profile preferences, and onboarding details in `users/{uid}` are readable only by `request.auth.uid == uid` or a verified Admin. Public teachers live in `public_teachers/{id}` with zero email/phone PII.
3. **Child Safety**: Child student records (`studentType == 'child'`) require `parentUid` and explicit consent metadata (`consentStatus`), and cannot access billing collections (`orders`, `entitlements`) belonging to other accounts.
4. **Immutable Ownership & Timestamps**: `createdAt` must equal `request.time` on creation and never mutate on update; `updatedAt` must equal `request.time` on update. Ownership keys (`uid`, `userUid`, `studentUid`, `buyerUid`, `requesterUid`) cannot change on update.
5. **No Shadow Fields**: Every `create` checks `hasAll` and `hasOnly`. Every `update` action branch checks `diff(existing()).affectedKeys().hasOnly([...])` AND passes `isValid[Entity](incoming())`.
6. **Verified Email Gate**: Standard write operations require `request.auth.token.email_verified == true`.
7. **Scoped List Queries**: Every `allow list` rule evaluates `resource.data` against `request.auth.uid` (or `isAdmin()`), never delegating filtering to client code.
8. **Immutable Audit Trail**: `audit_logs` records can only be created by verified admins and can never be updated or deleted.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Self-Admin Escalation**: `CREATE /users/{uid}` with `role: "super_admin"` by non-admin user.
2. **Email Spoofing**: `GET /audit_logs` with `email: "abumahdi.harazi@gmail.com"` and `email_verified: false`.
3. **Shadow Field Injection**: `CREATE /support_tickets/t1` adding `"isPriority": true`.
4. **Cross-Student PII Read**: `GET /users/{otherUid}` by signed-in student.
5. **Ownership Hijack**: `UPDATE /students/s1` changing `userUid` to attacker UID.
6. **ID Poisoning**: `CREATE /bookings/<150-char junk string>` violating `isValidId()`.
7. **Oversized String DoS**: `UPDATE /assignments/a1` with `submissionText` > 3000 chars.
8. **Client-Spoofed Timestamp**: `CREATE /lesson_progress/p1` with `updatedAt` != `request.time`.
9. **Terminal State Mutation**: `UPDATE /bookings/b1` where existing `status == "completed"` by non-admin student.
10. **Unauthorized Audit Tamper**: `DELETE /audit_logs/l1` even by admin.
11. **Unlinked Parent Read**: `GET /students/{otherChild}` where `parentUid != request.auth.uid`.
12. **Blanket Order List Scraping**: `LIST /orders` without matching `buyerUid == request.auth.uid` (non-admin).

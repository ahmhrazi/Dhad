# Permissions Matrix & Open Decisions

## Role Enforcement
Authoritative enforcement runs inside `/firestore.rules`:
- Self-registration (`users/{uid}`) allows only `student` or `parent` roles.
- Standard write operations require `email_verified == true`.
- Child profiles hide billing collections and require explicit parent consent flags.
- Public directories (`public_teachers`, `public_certificates`) contain zero private email/phone PII.
- Order payment confirmation (`sandbox_adapter`) must precede `entitlements` creation.
- Immutable `audit_logs` allow verified admin creation only; update/delete are globally denied.

## Client RBAC Module
See `/src/lib/permissions.ts` for the centralized `module.action` role permission table covering: `student`, `parent`, `teacher`, `academic_supervisor`, `academic_manager`, `finance_manager`, `support_agent`, `content_manager`, `admin`, and `super_admin`.

## Open Vendor Decisions (Before Live Commercial Launch)
1. Official Academy brand name, domain, and final logo SVG.
2. Production Video Provider (`VideoProvider` adapter: Zoom / LiveKit / Daily).
3. Production Payment Gateway (`PaymentProvider` adapter: Stripe / Tap / Paddle) with signed webhook verification.
4. Transactional Email Provider (`EmailProvider` adapter: Resend / SES / Postmark).
5. Final Legal review of child data privacy & recording retention policies across target markets.

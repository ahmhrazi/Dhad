import type { AcademyRole, PortalView } from '@/src/types/academy';

export type PermissionKey =
  | 'students.read'
  | 'students.write'
  | 'curriculum.read'
  | 'curriculum.manage'
  | 'bookings.create'
  | 'bookings.manage_assigned'
  | 'bookings.manage_all'
  | 'assignments.submit'
  | 'assignments.grade'
  | 'billing.view_own'
  | 'billing.manage_all'
  | 'certificates.issue'
  | 'audit.read'
  | 'roles.manage'
  | 'tickets.manage';

const ROLE_PERMISSIONS: Record<AcademyRole, PermissionKey[]> = {
  student: ['students.read', 'curriculum.read', 'bookings.create', 'assignments.submit', 'billing.view_own'],
  parent: ['students.read', 'students.write', 'curriculum.read', 'bookings.create', 'billing.view_own'],
  teacher: ['students.read', 'curriculum.read', 'bookings.manage_assigned', 'assignments.grade'],
  admin: [
    'students.read',
    'students.write',
    'curriculum.read',
    'curriculum.manage',
    'bookings.manage_all',
    'assignments.grade',
    'billing.manage_all',
    'certificates.issue',
    'audit.read',
    'tickets.manage',
  ],
  super_admin: [
    'students.read',
    'students.write',
    'curriculum.read',
    'curriculum.manage',
    'bookings.manage_all',
    'assignments.grade',
    'billing.manage_all',
    'certificates.issue',
    'audit.read',
    'roles.manage',
    'tickets.manage',
  ],
  academic_manager: ['students.read', 'students.write', 'curriculum.read', 'curriculum.manage', 'bookings.manage_all', 'certificates.issue'],
  academic_supervisor: ['students.read', 'curriculum.read', 'bookings.manage_all', 'assignments.grade'],
  finance_manager: ['billing.manage_all', 'audit.read'],
  support_agent: ['students.read', 'tickets.manage'],
  content_manager: ['curriculum.read', 'curriculum.manage'],
};

export function hasPermission(role: AcademyRole, permission: PermissionKey, isBootstrappedAdmin = false): boolean {
  if (isBootstrappedAdmin) return true;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function defaultPortalForRole(role: AcademyRole): PortalView {
  switch (role) {
    case 'parent':
      return 'parent';
    case 'teacher':
      return 'teacher';
    case 'finance_manager':
      return 'finance';
    case 'admin':
    case 'super_admin':
    case 'academic_manager':
    case 'academic_supervisor':
    case 'support_agent':
    case 'content_manager':
      return 'admin';
    default:
      return 'student';
  }
}

export function isStaffRole(role: AcademyRole): boolean {
  return ['admin', 'super_admin', 'academic_manager', 'academic_supervisor', 'finance_manager', 'support_agent', 'content_manager'].includes(role);
}

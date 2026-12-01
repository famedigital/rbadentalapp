import type { AppRole } from '../types/hospital';
import type { UserRole } from '../types/dental';
import { useDentalStore } from '../store/useDentalStore';

/** Map session/auth role → suite store role + default tab. */
export function applySuiteRoleFromSession(role: AppRole) {
  const suiteRole: UserRole =
    role === 'platform_superadmin' || role === 'org_admin'
      ? 'superadmin'
      : role === 'nurse'
        ? 'nurse'
        : role === 'pharmacy'
          ? 'pharmacy'
          : role === 'patient'
            ? 'patient'
            : 'doctor';

  useDentalStore.getState().switchRole(suiteRole);
}

export function suitePathAfterLogin(fromPath?: string | null): string {
  if (fromPath && fromPath.startsWith('/suite')) return fromPath;
  return '/suite';
}

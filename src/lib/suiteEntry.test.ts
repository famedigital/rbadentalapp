import { beforeEach, describe, expect, it } from 'vitest';
import { useDentalStore } from '../store/useDentalStore';
import { applySuiteRoleFromSession, suitePathAfterLogin } from './suiteEntry';

describe('suiteEntry', () => {
  beforeEach(() => {
    useDentalStore.getState().switchRole('doctor');
  });

  it('maps platform admin to superadmin tab', () => {
    applySuiteRoleFromSession('platform_superadmin');
    const s = useDentalStore.getState();
    expect(s.currentRole).toBe('superadmin');
    expect(s.activeTab).toBe('admin');
  });

  it('maps pharmacy to pharmacy tab', () => {
    applySuiteRoleFromSession('pharmacy');
    expect(useDentalStore.getState().activeTab).toBe('pharmacy');
  });

  it('only resumes /suite fromPath', () => {
    expect(suitePathAfterLogin('/suite')).toBe('/suite');
    expect(suitePathAfterLogin('/app/old')).toBe('/suite');
    expect(suitePathAfterLogin(null)).toBe('/suite');
  });
});

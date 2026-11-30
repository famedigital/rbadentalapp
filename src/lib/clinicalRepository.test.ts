import { describe, expect, it } from 'vitest';
import { clinicalBackend, pingClinicalApi } from './clinicalRepository';

describe('clinicalRepository', () => {
  it('defaults to demo-memory without Supabase env', () => {
    expect(clinicalBackend()).toBe('demo-memory');
  });

  it('ping returns demo in demo mode', async () => {
    await expect(pingClinicalApi()).resolves.toBe('demo');
  });
});

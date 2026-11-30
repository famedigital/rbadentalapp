/**
 * Clinical source-of-truth adapter.
 * Demo mode → in-memory `useHospitalStore`.
 * Production → Supabase tables + Storage (private buckets) under RLS.
 * Never write clinical entities to localStorage.
 */
import { isDemoMode, supabase } from './supabase';

export function clinicalBackend() {
  return isDemoMode || !supabase ? 'demo-memory' : 'supabase';
}

export async function pingClinicalApi(): Promise<'ok' | 'demo' | 'error'> {
  if (clinicalBackend() === 'demo-memory') return 'demo';
  try {
    const { error } = await supabase!.from('organizations').select('id').limit(1);
    return error ? 'error' : 'ok';
  } catch {
    return 'error';
  }
}

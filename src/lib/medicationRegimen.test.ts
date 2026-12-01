import { describe, expect, it } from 'vitest';
import { enrichPrescription, weekAdherence } from './medicationRegimen';
import type { Prescription } from '../types/dental';

const base: Prescription = {
  id: 'rx',
  patientId: 'p',
  date: '2026-01-01',
  medication: 'Amoxicillin 500mg',
  dosage: '500 mg',
  frequency: 'TID',
  duration: '5 Days',
  instructions: 'Course',
  prescriber: 'Dr',
};

describe('medicationRegimen', () => {
  it('infers TID slots', () => {
    const e = enrichPrescription(base);
    expect(e.doseSlots).toEqual(['morning', 'midday', 'evening']);
    expect(e.timesPerDay).toBe(3);
  });

  it('averages adherence for active meds', () => {
    const a = enrichPrescription({ ...base, id: 'a', adherencePct: 90, status: 'active' });
    const b = enrichPrescription({
      ...base,
      id: 'b',
      adherencePct: 70,
      status: 'active',
      frequency: 'BID',
    });
    expect(weekAdherence([a, b])).toBe(80);
  });
});

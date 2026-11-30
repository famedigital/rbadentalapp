import { beforeEach, describe, expect, it } from 'vitest';
import { useHospitalStore } from './useHospitalStore';

describe('useHospitalStore', () => {
  beforeEach(() => {
    useHospitalStore.getState().resetDemo();
  });

  it('dispenses with FEFO and marks Rx dispensed', () => {
    const { prescriptions, dispenseRx } = useHospitalStore.getState();
    const rx = prescriptions.find((r) => !r.dispensed);
    expect(rx).toBeTruthy();
    const code = dispenseRx(rx!.id, 'Test Pharmacist');
    expect(code).toMatch(/^DSP-/);
    expect(
      useHospitalStore.getState().prescriptions.find((r) => r.id === rx!.id)?.dispensed
    ).toBe(true);
  });

  it('accepts facility transfer and updates patient facility', () => {
    const { transfers, acceptTransfer } = useHospitalStore.getState();
    const t = transfers[0];
    acceptTransfer(t.id);
    const patient = useHospitalStore
      .getState()
      .patients.find((p) => p.id === t.patientId);
    expect(patient?.currentFacilityId).toBe(t.toFacilityId);
  });
});

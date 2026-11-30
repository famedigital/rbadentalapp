import { useEffect, useState } from 'react';
import { useHospitalStore } from '../../store/useHospitalStore';
import { useSessionStore } from '../../store/useSessionStore';

/** Offline cue + low-stock / referral alerts — clinical velocity OS chrome. */
export function ClinicalVelocityBar() {
  const session = useSessionStore((s) => s.session);
  const [online, setOnline] = useState(
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const pendingRx = useHospitalStore(
    (s) => s.prescriptions.filter((r) => !r.dispensed).length
  );
  const openReferrals = useHospitalStore(
    (s) => s.referrals.filter((r) => r.status === 'requested').length
  );

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  if (!session) return null;

  return (
    <div className="fixed bottom-3 right-3 z-40 flex flex-col gap-2 items-end pointer-events-none">
      {!online && (
        <div className="pointer-events-auto rounded-xl bg-[var(--hm-warn)] text-white text-xs font-bold px-3 py-2 shadow-lg">
          Offline — queue local drafts (no controlled dispense)
        </div>
      )}
      {session.role === 'pharmacy' && pendingRx > 0 && (
        <div className="pointer-events-auto rounded-xl bg-[var(--hm-pine)] text-white text-xs font-bold px-3 py-2 shadow-lg">
          {pendingRx} Rx waiting
        </div>
      )}
      {(session.role === 'doctor' || session.role === 'nurse') && openReferrals > 0 && (
        <div className="pointer-events-auto rounded-xl bg-[var(--hm-maroon)] text-white text-xs font-bold px-3 py-2 shadow-lg">
          {openReferrals} referral(s)
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useDentalStore } from '../store/useDentalStore';

export function useIsLightTheme(): boolean {
  const themeMode = useDentalStore((s) => s.themeMode);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return themeMode === 'light' || (themeMode === 'system' && !systemDark);
}

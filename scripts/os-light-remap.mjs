import fs from 'fs';
import path from 'path';

const files = [
  'src/components/patients/PatientsView.tsx',
  'src/components/patients/Patient360Modal.tsx',
  'src/components/schedule/ScheduleView.tsx',
  'src/components/pharmacy/PharmacyView.tsx',
  'src/components/portal/PatientPortalView.tsx',
  'src/components/clinic/ClinicToolsView.tsx',
  'src/components/clinical/AccountMenu.tsx',
  'src/components/clinical/GlobalSearchBar.tsx',
  'src/components/clinical/QuickClinicalLogSheet.tsx',
  'src/components/admin/SuperAdminView.tsx',
];

const reps = [
  [/text-white(?![\w/-])/g, 'text-[var(--os-ink)]'],
  [/text-slate-100/g, 'text-[var(--os-ink)]'],
  [/text-slate-200/g, 'text-[var(--os-ink)]'],
  [/text-slate-300/g, 'text-[var(--os-ink-2)]'],
  [/text-slate-400/g, 'text-[var(--os-ink-soft)]'],
  [/text-slate-500/g, 'text-[var(--os-ink-soft)]'],
  [/text-sky-300/g, 'text-[var(--os-coral)]'],
  [/text-sky-200/g, 'text-[var(--os-coral)]'],
  [/text-sky-100/g, 'text-[var(--os-ink)]'],
  [/hover:text-sky-200/g, 'hover:text-[var(--os-coral)]'],
  [/hover:text-sky-300/g, 'hover:text-[var(--os-coral)]'],
  [/hover:text-white/g, 'hover:text-[var(--os-ink)]'],
  [/hover:border-sky-400\/45/g, 'hover:border-[var(--os-line-2)]'],
  [/hover:border-sky-400\/40/g, 'hover:border-[var(--os-line-2)]'],
  [/hover:border-sky-400\/35/g, 'hover:border-[var(--os-line-2)]'],
  [/hover:border-sky-400\/50/g, 'hover:border-[var(--os-line-2)]'],
  [/border-white\/10/g, 'border-[var(--os-line)]'],
  [/border-white\/12/g, 'border-[var(--os-line)]'],
  [/border-white\/15/g, 'border-[var(--os-line)]'],
  [/border-white\/8/g, 'border-[var(--os-line)]'],
  [/bg-white\/5/g, 'bg-[var(--os-card-2)]'],
  [/bg-white\/6/g, 'bg-[var(--os-card-2)]'],
  [/bg-white\/8/g, 'bg-[var(--os-card-2)]'],
  [/bg-white\/10/g, 'bg-[var(--os-card-2)]'],
  [/bg-white\/12/g, 'bg-[var(--os-card-2)]'],
  [/hover:bg-white\/5/g, 'hover:bg-[var(--os-card-2)]'],
  [/hover:bg-white\/6/g, 'hover:bg-[var(--os-card-2)]'],
  [/hover:bg-white\/8/g, 'hover:bg-[var(--os-card-2)]'],
  [/hover:bg-white\/10/g, 'hover:bg-[var(--os-card-3)]'],
  [/hover:bg-white\/12/g, 'hover:bg-[var(--os-card-3)]'],
  [/bg-slate-950\/70/g, 'bg-[var(--os-panel)]'],
  [/bg-slate-950\/40/g, 'bg-[var(--os-panel)]'],
  [/bg-slate-900\/80/g, 'bg-[var(--os-panel)]'],
  [/bg-slate-900\/70/g, 'bg-[var(--os-panel)]'],
  [/bg-slate-950/g, 'bg-[var(--os-panel)]'],
  [/bg-slate-900/g, 'bg-[var(--os-panel)]'],
  [/bg-sky-500\/20/g, 'bg-[var(--os-coral-soft)]'],
  [/bg-sky-500\/15/g, 'bg-[var(--os-coral-soft)]'],
  [/border-sky-400\/30/g, 'border-[var(--os-coral)]/30'],
  [/border-sky-400\/25/g, 'border-[var(--os-coral)]/25'],
  [/border-sky-400\/35/g, 'border-[var(--os-coral)]/30'],
  [/placeholder:text-slate-500/g, 'placeholder:text-[var(--os-ink-soft)]'],
  [/placeholder:text-slate-400/g, 'placeholder:text-[var(--os-ink-soft)]'],
  [/focus:border-sky-400/g, 'focus:border-[var(--os-ink)]'],
  [/focus:ring-sky-400\/40/g, 'focus:ring-[var(--os-coral)]/30'],
];

for (const f of files) {
  const p = path.join(process.cwd(), f);
  let s = fs.readFileSync(p, 'utf8');
  const before = s;
  for (const [re, to] of reps) s = s.replace(re, to);
  if (s !== before) {
    fs.writeFileSync(p, s);
    console.log('updated', f);
  } else {
    console.log('noop', f);
  }
}

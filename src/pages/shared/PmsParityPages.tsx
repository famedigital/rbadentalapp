import { Link, Route, Routes } from 'react-router-dom';
import { ClinicToolsView } from '../../components/clinic/ClinicToolsView';

const SECTIONS = [
  {
    path: 'plans',
    title: 'Treatment plans',
    blurb: 'Multi-visit plans with phased procedures and consent gates.',
  },
  {
    path: 'recalls',
    title: 'Recalls',
    blurb: 'Periodontal / prophylaxis / readiness recall lists with SMS/Telegram hooks.',
  },
  {
    path: 'lab',
    title: 'Lab cases',
    blurb: 'Prostho lab tickets, shade, due dates, and courier status.',
  },
  {
    path: 'consents',
    title: 'Consents / e-sign',
    blurb: 'Procedure consents with witness + patient signature capture.',
  },
  {
    path: 'readiness',
    title: 'Readiness mass mode',
    blurb: 'Unit-level dental readiness screening for deployments.',
  },
  {
    path: 'notify',
    title: 'Notify',
    blurb: 'Telegram / SMS appointment and recall notifications (server-side only).',
  },
];

function Hub() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#070b14] text-white p-2 sm:p-3 border border-white/10">
        <ClinicToolsView />
      </div>
      <div className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-extrabold gemini-text">Department PMS Modules</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {SECTIONS.map((s) => (
            <Link
              key={s.path}
              to={s.path}
              className="block glass-card rounded-2xl p-4 hover:border-sky-400/45 transition"
            >
              <p className="font-bold text-white">{s.title}</p>
              <p className="text-xs text-slate-400 mt-1">{s.blurb}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function Section({ title, blurb }: { title: string; blurb: string }) {
  return (
    <div className="space-y-3 max-w-xl">
      <Link to=".." className="text-xs font-bold text-sky-300 hover:underline">
        ← Back to PMS
      </Link>
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">{title}</h1>
      <p className="text-sm text-slate-300">{blurb}</p>
      <div className="glass-card rounded-2xl p-4 text-sm text-slate-200">
        Demo scaffold ready — wire Supabase tables + RPCs in migrate-clinical.
      </div>
    </div>
  );
}

export function PmsParityPages() {
  return (
    <Routes>
      <Route index element={<Hub />} />
      {SECTIONS.map((s) => (
        <Route
          key={s.path}
          path={s.path}
          element={<Section title={s.title} blurb={s.blurb} />}
        />
      ))}
    </Routes>
  );
}

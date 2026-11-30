import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Building2,
  CalendarDays,
  Monitor,
  Moon,
  Pill,
  Printer,
  QrCode,
  Shield,
  Sparkles,
  Stethoscope,
  Sun,
} from 'lucide-react';
import { useDentalStore } from '../store/useDentalStore';

const HIGHLIGHTS = [
  {
    icon: Box,
    title: 'Lifelike 3D Teeth & Craniofacial Ortho',
    desc: 'Interactive 32-tooth sculpted arch, scalloped gingiva, X-Ray mode, 3D area marking, Before/After tooth photos, and 3D Face/Skull Ceph analysis.',
  },
  {
    icon: CalendarDays,
    title: 'Chair-Column Calendar & Self-Booking',
    desc: '08:00–18:00 3-Chair Hour Grid, Day/Week/Month views, patient available-slot requests, Nurse/Doctor approval, and free Telegram & Email confirmations.',
  },
  {
    icon: Building2,
    title: '10 Specialist Dental Departments',
    desc: 'Tailored workspaces for Endodontics, Oral Surgery, Prosthodontics (Vita Shade Matrix), Implants, Perio, Orthodontics (ABO/IOTN), Pediatric & Readiness.',
  },
  {
    icon: Pill,
    title: 'WHO/ASHP Pharmacy & TVS Sticker Printer',
    desc: 'Public & RBA CID/Phone dispensing, 5-Rights & allergy alerts, FEFO stock ledger, Prescribed-vs-Dispensed tally, and 58×40mm TVS thermal stickers.',
  },
  {
    icon: Printer,
    title: 'A4 Hospital Print Center & Door QR',
    desc: 'Official RBA Dental Hospital A4 Clinical Reports, Rx, Tx Consent, Intake Forms, plus scannable Door QR check-in codes.',
  },
  {
    icon: Stethoscope,
    title: 'Role Portals & Zero-Latency Sync',
    desc: 'Dedicated workflows for Doctors, Nurses, Pharmacy, Public & RBA Patients, and SuperAdmin — responsive on both Desktop & 100% Mobile.',
  },
];

export function LandingPage() {
  const themeMode = useDentalStore((s) => s.themeMode);
  const setThemeMode = useDentalStore((s) => s.setThemeMode);
  const nextTheme = themeMode === 'dark' ? 'light' : themeMode === 'light' ? 'system' : 'dark';

  return (
    <div className="min-h-screen aurora-bg dot-grid text-slate-100 flex flex-col overflow-y-auto">
      {/* Glass Top Nav */}
      <header className="sticky top-0 z-20 glass-panel border-x-0 border-t-0 px-5 lg:px-10 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl gemini-btn flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tight gemini-text">
              Next-Gen Hospital OS
            </p>
            <p className="text-[10px] text-slate-400">
              Royal Bhutan Army Medical &amp; Dental • Multi-Facility Software
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setThemeMode(nextTheme)}
            title={`Theme: ${themeMode} (click to switch to ${nextTheme})`}
            className="px-3 py-2 rounded-xl glass-card text-xs font-bold text-slate-200 hover:text-white flex items-center gap-1.5 cursor-pointer transition"
          >
            {themeMode === 'light' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : themeMode === 'dark' ? (
              <Moon className="w-3.5 h-3.5 text-sky-300" />
            ) : (
              <Monitor className="w-3.5 h-3.5 text-emerald-300" />
            )}
            <span className="hidden sm:inline capitalize">{themeMode}</span>
          </button>
          <Link
            to="/login"
            className="px-3.5 py-2 rounded-xl glass-card text-xs font-bold text-slate-200 hover:text-white transition"
          >
            Staff Sign In
          </Link>
          <Link
            to="/suite"
            className="px-4 py-2 rounded-xl gemini-btn text-xs font-bold flex items-center gap-1.5 transition"
          >
            Launch 3D Suite
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-5 lg:px-10 pt-12 pb-14 max-w-6xl mx-auto w-full grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-card border-sky-400/30 text-[11px] font-bold text-sky-300">
            <Shield className="w-3.5 h-3.5 text-amber-300" />
            Kingdom of Bhutan • Public &amp; Military Healthcare
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-white">
            Next-Gen <span className="gemini-text">Hospital Software</span> OS.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
            Built for busy Doctors, Nurses, Pharmacists, and both <strong>Public</strong> &amp;{' '}
            <strong>RBA Personnel</strong> patients. Zero-latency 3D dental &amp; clinical charting,
            10 specialist departments, chair-column scheduling, TVS sticker printing, and A4 hospital reports.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/suite"
              className="px-5 py-3 rounded-2xl gemini-btn font-bold text-sm flex items-center gap-2 active:scale-95 transition"
            >
              <Sparkles className="w-4 h-4" />
              Open Full 3D Clinical Suite
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="px-5 py-3 rounded-2xl glass-card font-bold text-sm text-slate-100 hover:border-sky-400/40 transition flex items-center gap-2"
            >
              <QrCode className="w-4 h-4 text-amber-300" />
              Role & Facility Login
            </Link>
          </div>
        </div>

        {/* Live Role Quick-Access Preview Card */}
        <div className="lg:col-span-5 glass-card-glow rounded-3xl p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-extrabold gemini-text uppercase tracking-wider">
                Instant Role Portals
              </span>
            </div>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
              Live Suite
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {[
              {
                badge: 'MD',
                tone: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
                title: 'Doctor Workstation',
                sub: '3D Chart • 10 Specialist Depts • Ortho 3D Face • + Log',
                to: '/suite',
              },
              {
                badge: 'RN',
                tone: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
                title: 'Nurse & Chair Schedule',
                sub: '08:00–18:00 3-Chair Grid • Call Log • Portal Approvals',
                to: '/login/nurse',
              },
              {
                badge: 'RX',
                tone: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
                title: 'Pharmacy & TVS Stickers',
                sub: 'CID/Phone Dispense • FEFO • Audit Tally • 58×40mm Labels',
                to: '/login/pharmacy',
              },
              {
                badge: 'PT',
                tone: 'bg-violet-500/20 text-violet-300 border-violet-400/30',
                title: 'Patient Portal (CID / Phone)',
                sub: 'Available Slots • Door QR Check-In • Telegram & Email',
                to: '/login/patient',
              },
              {
                badge: 'ADM',
                tone: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
                title: 'SuperAdmin & Door QR Mgt',
                sub: 'Staff Performance • Work Records • Scannable Room QRs',
                to: '/login/platform',
              },
            ].map((item) => (
              <Link
                key={item.title}
                to={item.to}
                className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-sky-400/35 flex items-center justify-between gap-3 transition group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl border text-[11px] font-extrabold flex items-center justify-center shrink-0 ${item.tone}`}
                  >
                    {item.badge}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white group-hover:text-sky-300 transition">
                      {item.title}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">{item.sub}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-300 group-hover:translate-x-0.5 transition shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Live Clinical Stats Strip */}
      <section className="px-5 lg:px-10 pb-8 max-w-6xl mx-auto w-full">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { value: '32-Tooth', label: 'Interactive 3D Arch + Ortho' },
            { value: '10 Depts', label: 'Endo, OMFS, Prostho, Perio' },
            { value: '58×40mm', label: 'TVS Thermal Rx Stickers' },
            { value: 'Ctrl+K', label: 'Zero-Mouse Keyboard Velocity' },
          ].map((stat) => (
            <div
              key={stat.value}
              className="px-4 py-3 rounded-2xl glass-card flex flex-col justify-center"
            >
              <p className="text-base sm:text-lg font-extrabold gemini-text">{stat.value}</p>
              <p className="text-[11px] text-slate-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="px-5 lg:px-10 pb-14 max-w-6xl mx-auto w-full grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {HIGHLIGHTS.map((h) => {
          const Icon = h.icon;
          return (
            <div key={h.title} className="p-4 rounded-2xl glass-card space-y-2">
              <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center">
                <Icon className="w-4 h-4 text-sky-300" />
              </div>
              <h2 className="text-sm font-bold text-white">{h.title}</h2>
              <p className="text-xs text-slate-400 leading-relaxed">{h.desc}</p>
            </div>
          );
        })}
      </section>

      <footer className="mt-auto border-t border-white/10 px-5 lg:px-10 py-5 text-[11px] text-slate-400 flex flex-wrap gap-3 justify-between">
        <span>Next-Gen Hospital Software • Royal Bhutan Army Medical &amp; Dental</span>
        <span>Public &amp; RBA Care • Offline-First + Multi-Facility Ready</span>
      </footer>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Box,
  CalendarDays,
  Camera,
  ChevronDown,
  ClipboardPlus,
  FlaskConical,
  Inbox,
  LayoutDashboard,
  Pill,
  Shield,
  Sparkles,
  Stethoscope,
  UserCheck,
  Users,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';

interface MegaItem {
  id: string;
  title: string;
  description: string;
  icon: React.FC<{ className?: string }>;
  accentClass: string;
  onSelect: () => void;
}

interface MegaGroup {
  id: 'clinical' | 'patients' | 'diagnostics' | 'ops';
  label: string;
  summary: string;
  items: MegaItem[];
}

interface MegaMenuBarProps {
  onOpenInbox: () => void;
}

export const MegaMenuBar: React.FC<MegaMenuBarProps> = ({ onOpenInbox }) => {
  const setActiveTab = useDentalStore((s) => s.setActiveTab);
  const setDashboardMode = useDentalStore((s) => s.setDashboardMode);
  const openQuickLog = useDentalStore((s) => s.openQuickLog);
  const openPhotoSheet = useDentalStore((s) => s.openPhotoSheet);
  const selectedDepartment = useDentalStore((s) => s.selectedDepartment);
  const activeTab = useDentalStore((s) => s.activeTab);
  const dashboardMode = useDentalStore((s) => s.dashboardMode);

  const [openGroup, setOpenGroup] = useState<MegaGroup['id'] | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenGroup(null);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenGroup(null);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const groups: MegaGroup[] = [
    {
      id: 'clinical',
      label: 'Clinical',
      summary: 'Chairside visits, 3D chart, departments & outcomes',
      items: [
        {
          id: 'opd-fast',
          title: 'OPD Fast Flow',
          description: '1-screen visit: triage, smart bundles, Rx & next patient.',
          icon: Sparkles,
          accentClass: 'bg-[#dcfce7] text-[#166534]',
          onSelect: () => setDashboardMode('fast'),
        },
        {
          id: 'chart-3d',
          title: '3D Dental Chart',
          description: 'Interactive 32-tooth WebGL odontogram, logs & snapshots.',
          icon: Box,
          accentClass: 'bg-[#e0f2fe] text-[#075985]',
          onSelect: () => setActiveTab('chart'),
        },
        {
          id: 'dept-dash',
          title: `${selectedDepartment} Dash`,
          description: 'Your specialized unit queue, active cases & tools.',
          icon: Stethoscope,
          accentClass: 'bg-[#fef3c7] text-[#92400e]',
          onSelect: () => setDashboardMode('specialty'),
        },
        {
          id: 'all-depts',
          title: 'All 9 Departments & Ortho',
          description: 'Endo, OMFS, Prostho, Ortho (ABO), Perio, Implants & Readiness.',
          icon: LayoutDashboard,
          accentClass: 'bg-[#f5e0d5] text-[#6e2a17]',
          onSelect: () => setActiveTab('clinic'),
        },
        {
          id: 'today-kpi',
          title: 'Hospital Overview',
          description: 'Daily KPIs, active patient file & in-room status.',
          icon: LayoutDashboard,
          accentClass: 'bg-[#edf1f4] text-[#1e3a5f]',
          onSelect: () => setDashboardMode('today'),
        },
        {
          id: 'outcomes',
          title: 'Outcomes & Analytics',
          description: 'Caseload by department & busiest clinic hours heatmap.',
          icon: BarChart3,
          accentClass: 'bg-[#e0e7ff] text-[#3730a3]',
          onSelect: () => setDashboardMode('outcomes'),
        },
      ],
    },
    {
      id: 'patients',
      label: 'Patients',
      summary: 'Records, chair schedule, bio-data print & patient portal',
      items: [
        {
          id: 'pat-index',
          title: 'Master Patient Index',
          description: 'Search CID, edit bio-data, allergies, labs & history.',
          icon: Users,
          accentClass: 'bg-[#e0f2fe] text-[#075985]',
          onSelect: () => setActiveTab('patients'),
        },
        {
          id: 'schedule',
          title: 'Chair Schedule',
          description: 'Day / Week / Month swimlanes, shift, replace & approvals.',
          icon: CalendarDays,
          accentClass: 'bg-[#fef3c7] text-[#92400e]',
          onSelect: () => setActiveTab('schedule'),
        },
        {
          id: 'portal-preview',
          title: 'Patient Portal View',
          description: 'Whole-body vitals, meds, Door QR check-in & PDF bio-data.',
          icon: UserCheck,
          accentClass: 'bg-[#dcfce7] text-[#166534]',
          onSelect: () => setActiveTab('portal'),
        },
      ],
    },
    {
      id: 'diagnostics',
      label: 'Labs & Rx',
      summary: 'Lab orders, sample stickers, reports & pharmacy POS',
      items: [
        {
          id: 'lab-queue',
          title: 'Laboratory & Sample Stickers',
          description: 'Order tests, print 58×40mm QR stickers & enter readings.',
          icon: FlaskConical,
          accentClass: 'bg-[#e0f2fe] text-[#075985]',
          onSelect: () => setActiveTab('lab'),
        },
        {
          id: 'pharmacy-pos',
          title: 'Pharmacy & Register POS',
          description: '4-lane Rx board, FEFO stock, 3-rights check & counter sale.',
          icon: Pill,
          accentClass: 'bg-[#dcfce7] text-[#166534]',
          onSelect: () => setActiveTab('pharmacy'),
        },
        {
          id: 'quick-log',
          title: 'Express Clinical Log / Rx',
          description: 'Fast entry for tooth findings, SOAP notes & multi-meds.',
          icon: ClipboardPlus,
          accentClass: 'bg-[#f5e0d5] text-[#6e2a17]',
          onSelect: () => openQuickLog(),
        },
      ],
    },
    {
      id: 'ops',
      label: 'Clinic Ops',
      summary: 'Inbox, clinical photos & multi-tenant hospital admin',
      items: [
        {
          id: 'inbox',
          title: 'Clinical Inbox & Messages',
          description: 'Async messages between Doctor, Lab, Pharmacy, Nurse & Patient.',
          icon: Inbox,
          accentClass: 'bg-[#fef3c7] text-[#92400e]',
          onSelect: () => onOpenInbox(),
        },
        {
          id: 'photos',
          title: 'Clinical Photo Studio',
          description: 'Capture & organize intraoral and extraoral patient photos.',
          icon: Camera,
          accentClass: 'bg-[#e0f2fe] text-[#075985]',
          onSelect: () => openPhotoSheet(),
        },
        {
          id: 'admin',
          title: 'SuperAdmin & Multi-Tenant',
          description: 'Create Doctor/Nurse/Lab logins, hospitals, branches & QR.',
          icon: Shield,
          accentClass: 'bg-[#e0e7ff] text-[#3730a3]',
          onSelect: () => setActiveTab('admin'),
        },
      ],
    },
  ];

  const activeGroupId: MegaGroup['id'] =
    activeTab === 'patients' || activeTab === 'schedule' || activeTab === 'portal'
      ? 'patients'
      : activeTab === 'lab' || activeTab === 'pharmacy'
      ? 'diagnostics'
      : activeTab === 'admin'
      ? 'ops'
      : 'clinical';

  const activePanel = groups.find((g) => g.id === openGroup) ?? null;

  return (
    <div ref={containerRef} className="relative hidden lg:flex items-center gap-1">
      {groups.map((grp) => {
        const isOpen = openGroup === grp.id;
        const isCurrent = activeGroupId === grp.id;
        return (
          <button
            key={grp.id}
            type="button"
            aria-expanded={isOpen}
            onClick={() => setOpenGroup((cur) => (cur === grp.id ? null : grp.id))}
            className={`px-3.5 py-2 rounded-full text-sm font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              isOpen
                ? 'bg-[var(--os-ink)] text-[var(--os-btn-ink)] shadow-sm'
                : isCurrent
                ? 'bg-[var(--os-card-2)] text-[var(--os-ink)] border border-[var(--os-line-2)]'
                : 'text-[var(--os-ink-soft)] hover:text-[var(--os-ink)] hover:bg-[var(--os-card-2)]'
            }`}
          >
            <span>{grp.label}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        );
      })}

      {/* Mega Menu Dropdown Panel */}
      {activePanel && (
        <div
          role="menu"
          className="absolute left-0 top-full mt-2 w-[620px] max-w-[90vw] rounded-3xl bg-[var(--os-panel)] border border-[var(--os-line-2)] shadow-[var(--os-shadow-lg)] p-4 z-50 os-page-enter"
        >
          <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[var(--os-line)]">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--os-ink-soft)]">
                {activePanel.label} Menu
              </p>
              <p className="text-sm font-semibold text-[var(--os-ink)]">{activePanel.summary}</p>
            </div>
            {activePanel.id === 'clinical' && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--os-card-2)] text-[var(--os-ink)]">
                Active: {dashboardMode === 'fast' ? 'OPD Fast Flow' : dashboardMode}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {activePanel.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenGroup(null);
                    item.onSelect();
                  }}
                  className="p-3 rounded-2xl hover:bg-[var(--os-card-2)] border border-transparent hover:border-[var(--os-line)] text-left flex items-start gap-3 transition cursor-pointer group"
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.accentClass}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--os-ink)] group-hover:text-[var(--os-coral)] transition">
                      {item.title}
                    </p>
                    <p className="text-xs text-[var(--os-ink-soft)] leading-snug mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

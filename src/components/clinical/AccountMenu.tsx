import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Check, Edit3, LogOut, Monitor, Moon, Phone, Settings, Sun, User } from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { useSessionStore } from '../../store/useSessionStore';
import { BottomSheet } from '../layout/BottomSheet';
import type { DentalDepartment, ThemeMode, UserRole } from '../../types/dental';

const STAFF_DEPARTMENTS: DentalDepartment[] = [
  'Endodontics',
  'Oral Surgery (OMFS)',
  'Prosthodontics',
  'Orthodontics',
  'Implantology',
  'Periodontics',
  'Pediatric & Family',
  'Restorative',
  'Oral Radiology',
  'Military Readiness',
];

const ROLE_LABELS: Record<UserRole, string> = {
  doctor: 'Doctor / Clinician',
  nurse: 'Chairside Nurse',
  lab: 'Lab Technician',
  pharmacy: 'Pharmacist',
  patient: 'Patient Portal',
  superadmin: 'Hospital SuperAdmin',
};

export const AccountMenu: React.FC = () => {
  const navigate = useNavigate();
  const session = useSessionStore((s) => s.session);
  const signOut = useSessionStore((s) => s.signOut);

  const currentRole = useDentalStore((s) => s.currentRole);
  const switchRole = useDentalStore((s) => s.switchRole);
  const themeMode = useDentalStore((s) => s.themeMode);
  const setThemeMode = useDentalStore((s) => s.setThemeMode);
  const numberingSystem = useDentalStore((s) => s.numberingSystem);
  const toggleNumberingSystem = useDentalStore((s) => s.toggleNumberingSystem);
  const selectedDepartment = useDentalStore((s) => s.selectedDepartment);
  const setClinicTool = useDentalStore((s) => s.setClinicTool);

  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [customProfile, setCustomProfile] = useState<{
    name: string;
    mobile: string;
    designation: string;
  }>(() => {
    try {
      const raw = localStorage.getItem('rba_staff_profile');
      if (raw) return JSON.parse(raw) as { name: string; mobile: string; designation: string };
    } catch {
      // ignore parse errors
    }
    return { name: '', mobile: '+975 17 ', designation: '' };
  });
  const [profilePhoto, setProfilePhoto] = useState<string | null>(() => {
    try {
      return localStorage.getItem('rba_staff_profile_photo');
    } catch {
      return null;
    }
  });
  const fileRef = useRef<HTMLInputElement | null>(null);

  const saveProfileDetails = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem('rba_staff_profile', JSON.stringify(customProfile));
    } catch {
      // ignore quota errors
    }
    setEditingProfile(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfilePhoto(reader.result);
        try {
          localStorage.setItem('rba_staff_profile_photo', reader.result);
        } catch {
          // ignore storage quota errors
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const displayName = session?.displayName ?? 'Maj. Dr. Jigme Singye';
  const roleLabel = session?.role
    ? session.role.replace('_', ' ')
    : ROLE_LABELS[currentRole] ?? currentRole;
  const effectiveName = customProfile.name.trim() || displayName;
  const effectiveDesignation = customProfile.designation.trim() || roleLabel;

  const handleLogout = () => {
    setMenuOpen(false);
    signOut();
    navigate('/login');
  };

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label="Profile, Settings & Logout"
        title="Profile, Settings & Logout"
        className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl glass-card border border-[var(--os-line)] hover:border-[var(--os-line-2)] text-xs font-bold text-[var(--os-ink)] cursor-pointer transition"
      >
        <div className="w-6 h-6 rounded-lg gemini-btn flex items-center justify-center shrink-0 overflow-hidden">
          {profilePhoto ? (
            <img src={profilePhoto} alt={displayName} className="w-full h-full object-cover" />
          ) : (
            <User className="w-3.5 h-3.5 text-[var(--os-ink)]" />
          )}
        </div>
        <span className="hidden xl:inline max-w-[110px] truncate">{effectiveName.split(' ')[0]}</span>
      </button>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
          <div className="absolute right-0 top-full mt-1.5 w-60 z-50 modal-surface rounded-2xl p-2 shadow-2xl space-y-1">
            <div className="px-2.5 py-2 border-b border-[var(--os-line)]">
              <p className="text-xs font-extrabold text-[var(--os-ink)] truncate">{effectiveName}</p>
              <p className="text-[10px] text-[var(--os-coral)] capitalize truncate">
                {effectiveDesignation} • {session?.facility.name ?? 'RBA Dental Hospital'}
              </p>
              {customProfile.mobile.trim().length > 5 && (
                <p className="text-[10px] font-mono text-[var(--os-ink-soft)] truncate">
                  {customProfile.mobile}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setSettingsOpen(true);
              }}
              className="w-full px-2.5 py-2 rounded-xl hover:bg-[var(--os-card-2)] text-left text-xs font-semibold text-[var(--os-ink)] flex items-center gap-2 cursor-pointer transition"
            >
              <User className="w-3.5 h-3.5 text-[var(--os-coral)]" />
              My Profile
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setSettingsOpen(true);
              }}
              className="w-full px-2.5 py-2 rounded-xl hover:bg-[var(--os-card-2)] text-left text-xs font-semibold text-[var(--os-ink)] flex items-center gap-2 cursor-pointer transition"
            >
              <Settings className="w-3.5 h-3.5 text-[#92400e]" />
              Settings &amp; Preferences
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full px-2.5 py-2 rounded-xl hover:bg-[#fee2e2] text-left text-xs font-bold text-[#991b1b] flex items-center gap-2 cursor-pointer transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log Out / Switch User
            </button>
          </div>
        </>
      )}

      <BottomSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Profile & System Settings"
        subtitle={`${displayName} • ${roleLabel}`}
      >
        <div className="space-y-4">
          {/* Profile Summary + Upload Photo */}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="user"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <div className="p-3.5 rounded-2xl glass-card flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                title="Upload Profile Photo"
                className="relative w-12 h-12 rounded-xl gemini-btn flex items-center justify-center shrink-0 overflow-hidden cursor-pointer group"
              >
                {profilePhoto ? (
                  <img src={profilePhoto} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-5 h-5 text-[var(--os-ink)]" />
                )}
                <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                  <Camera className="w-4 h-4 text-[var(--os-ink)]" />
                </span>
              </button>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[var(--os-ink)] truncate">{effectiveName}</p>
                <p className="text-xs text-[var(--os-ink-soft)] capitalize truncate">
                  {effectiveDesignation} • {session?.facility.name ?? 'RBA Hospital Thimphu'}
                </p>
                {customProfile.mobile.trim().length > 5 && (
                  <p className="text-[11px] font-mono text-[var(--os-coral)] flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3" />
                    {customProfile.mobile}
                  </p>
                )}
                <div className="flex items-center gap-3 mt-1">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="text-[11px] font-bold text-[var(--os-coral)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Camera className="w-3 h-3" />
                    {profilePhoto ? 'Change Photo' : 'Upload Photo'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProfile((v) => !v)}
                    className="text-[11px] font-bold text-amber-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    {editingProfile ? 'Cancel Edit' : 'Edit Profile'}
                  </button>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-400/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log Out
            </button>
          </div>

          {editingProfile && (
            <form onSubmit={saveProfileDetails} className="p-3.5 rounded-2xl glass-card space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--os-coral)]">
                Edit Staff Profile &amp; Mobile
              </p>
              <input
                type="text"
                value={customProfile.name}
                onChange={(e) => setCustomProfile((p) => ({ ...p, name: e.target.value }))}
                placeholder={`Full Name (${displayName})`}
                className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="tel"
                  value={customProfile.mobile}
                  onChange={(e) => setCustomProfile((p) => ({ ...p, mobile: e.target.value }))}
                  placeholder="Mobile (+975 17...)"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                />
                <input
                  type="text"
                  value={customProfile.designation}
                  onChange={(e) => setCustomProfile((p) => ({ ...p, designation: e.target.value }))}
                  placeholder={`Designation (${roleLabel})`}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                />
              </div>
              {(currentRole === 'doctor' || currentRole === 'nurse') && (
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[var(--os-ink-soft)] mb-1">
                    Assigned Department
                  </label>
                  <select
                    value={selectedDepartment}
                    onChange={(e) => {
                      const dept = e.target.value as DentalDepartment;
                      setClinicTool('departments', dept);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                  >
                    {STAFF_DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2 rounded-xl gemini-btn text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Save Profile Changes
              </button>
            </form>
          )}

          {/* Appearance / Theme */}
          <div className="p-3.5 rounded-2xl glass-card space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--os-ink-soft)]">
              Appearance / Theme
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['system', 'light', 'dark'] as ThemeMode[]).map((mode) => {
                const Icon = mode === 'light' ? Sun : mode === 'dark' ? Moon : Monitor;
                const active = themeMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setThemeMode(mode)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 capitalize cursor-pointer transition ${
                      active
                        ? 'gemini-btn border-transparent'
                        : 'bg-[var(--os-card-2)] border-[var(--os-line)] text-[var(--os-ink-2)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clinical Preferences */}
          <div className="p-3.5 rounded-2xl glass-card space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--os-ink-soft)]">
              Clinical Preferences
            </p>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[var(--os-ink)]">Tooth Numbering System</p>
                <p className="text-[10px] text-[var(--os-ink-soft)]">Switch between FDI (11–48) &amp; Universal (1–32)</p>
              </div>
              <button
                type="button"
                onClick={toggleNumberingSystem}
                className="px-3 py-1.5 rounded-xl gemini-btn text-xs font-mono font-bold cursor-pointer"
              >
                {numberingSystem}
              </button>
            </div>
          </div>

          {/* Quick Role Switch (Demo / Multi-Role) */}
          <div className="p-3.5 rounded-2xl glass-card space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--os-ink-soft)]">
              Active Workstation Role
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {(['doctor', 'nurse', 'pharmacy', 'patient', 'superadmin'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    switchRole(r);
                    setSettingsOpen(false);
                  }}
                  className={`py-1.5 px-2.5 rounded-xl text-[11px] font-bold border capitalize cursor-pointer transition ${
                    currentRole === r
                      ? 'gemini-btn border-transparent'
                      : 'bg-[var(--os-card-2)] border-[var(--os-line)] text-[var(--os-ink-2)]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};

import React, { useState } from 'react';
import { Check, Inbox, Send } from 'lucide-react';
import { BottomSheet } from '../layout/BottomSheet';
import { useDentalStore } from '../../store/useDentalStore';
import type { UserRole } from '../../types/dental';

interface MessagesInboxSheetProps {
  open: boolean;
  onClose: () => void;
}

export const MessagesInboxSheet: React.FC<MessagesInboxSheetProps> = ({ open, onClose }) => {
  const currentRole = useDentalStore((s) => s.currentRole);
  const activeSpecialist = useDentalStore((s) => s.activeSpecialist);
  const messages = useDentalStore((s) => s.messages);
  const patients = useDentalStore((s) => s.patients);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const sendClinicalMessage = useDentalStore((s) => s.sendClinicalMessage);
  const markMessageRead = useDentalStore((s) => s.markMessageRead);

  const [toRole, setToRole] = useState<UserRole | 'all'>(
    currentRole === 'patient' ? 'doctor' : 'patient'
  );
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const activePatient = patients.find((p) => p.id === activePatientId) ?? patients[0];
  const senderName =
    currentRole === 'patient'
      ? activePatient?.name ?? 'Patient'
      : currentRole === 'lab'
      ? 'Central Lab'
      : currentRole === 'pharmacy'
      ? 'Dispensary Pharmacy'
      : activeSpecialist;

  const visibleMessages = messages.filter(
    (m) => m.toRole === currentRole || m.fromRole === currentRole || m.toRole === 'all' || currentRole === 'superadmin'
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;
    sendClinicalMessage({
      fromName: senderName,
      fromRole: currentRole,
      toRole,
      patientId: activePatient?.id,
      subject: subject.trim(),
      body: body.trim(),
    });
    setSubject('');
    setBody('');
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      wide
      title="Clinical Messages & Inbox"
      subtitle="Async Doctor ↔ Lab ↔ Pharmacy ↔ Nurse ↔ Patient communication"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs">
        <form onSubmit={handleSend} className="lg:col-span-5 p-3 rounded-2xl glass-card space-y-2 h-fit">
          <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
            <Inbox className="w-3.5 h-3.5 text-[var(--os-coral)]" />
            New Message
          </p>
          <select
            value={toRole}
            onChange={(e) => setToRole(e.target.value as UserRole | 'all')}
            className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] font-bold"
          >
            <option value="doctor">To: Doctor</option>
            <option value="nurse">To: Nurse</option>
            <option value="lab">To: Laboratory</option>
            <option value="pharmacy">To: Pharmacy</option>
            <option value="patient">To: Patient ({activePatient?.name.split(' ')[0]})</option>
            <option value="all">To: All Care Team</option>
          </select>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject (e.g. Lab inquiry, Rx clarification)"
            className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
          />
          <textarea
            rows={3}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write message..."
            className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
          />
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-[#1b1a18] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Send Message
          </button>
        </form>

        <div className="lg:col-span-7 space-y-2 max-h-[55vh] overflow-y-auto">
          {visibleMessages.length === 0 ? (
            <p className="text-xs text-[var(--os-ink-soft)] py-6 text-center">No messages in inbox.</p>
          ) : (
            visibleMessages.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-2xl border space-y-1 ${
                  m.read
                    ? 'bg-[var(--os-card-2)] border-[var(--os-line)]'
                    : 'bg-[var(--os-panel)] border-[var(--os-coral)]/40 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {!m.read && <span className="w-2 h-2 rounded-full bg-[var(--os-coral)]" />}
                    <span className="font-extrabold text-[var(--os-ink)]">{m.subject}</span>
                    <span className="px-1.5 py-0.5 rounded bg-[var(--os-card-2)] text-[9px] font-bold uppercase text-[var(--os-ink-soft)]">
                      {m.fromRole} → {m.toRole}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-[var(--os-ink-soft)]">{m.timestamp}</span>
                </div>
                <p className="text-[11px] text-[var(--os-ink-2)]">{m.body}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-[var(--os-ink-soft)]">From: {m.fromName}</span>
                  {!m.read && (
                    <button
                      type="button"
                      onClick={() => markMessageRead(m.id)}
                      className="px-2 py-0.5 rounded-lg bg-[#dcfce7] text-[#166534] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3 h-3" /> Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </BottomSheet>
  );
};

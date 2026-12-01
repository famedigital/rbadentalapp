import React, { useState } from 'react';
import { Check, Edit3, FileText, Pill, Trash2 } from 'lucide-react';
import type { LogKind, Prescription, SoapNote, ToothLogEntry } from '../../types/dental';
import { useDentalStore } from '../../store/useDentalStore';

const LOG_KINDS: LogKind[] = ['symptom', 'diagnosis', 'treatment', 'note'];

const fieldClass =
  'w-full px-2 py-1.5 rounded-lg bg-[var(--os-panel)] border border-[var(--os-line)] text-[var(--os-ink)] outline-none focus:border-[var(--os-ink)] placeholder:text-[var(--os-ink-soft)]';

/** Editable 3D tooth chart log card used in Patient 360 drawers. */
export const EditableToothLogCard: React.FC<{
  patientId: string;
  log: ToothLogEntry;
}> = ({ patientId, log }) => {
  const updateToothLog = useDentalStore((s) => s.updateToothLog);
  const deleteToothLog = useDentalStore((s) => s.deleteToothLog);
  const [editing, setEditing] = useState(false);
  const [kind, setKind] = useState<LogKind>(log.kind);
  const [title, setTitle] = useState(log.title);
  const [details, setDetails] = useState(log.details);
  const [code, setCode] = useState(log.code ?? '');

  const startEdit = () => {
    setKind(log.kind);
    setTitle(log.title);
    setDetails(log.details);
    setCode(log.code ?? '');
    setEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    updateToothLog(patientId, log.toothFdi, log.id, {
      kind,
      title: title.trim(),
      details: details.trim(),
      code: code.trim() || undefined,
    });
    setEditing(false);
  };

  return (
    <div className="p-3 rounded-2xl bg-[var(--os-panel)] border border-[var(--os-line)] shadow-[var(--os-shadow)] space-y-1.5 border-l-[3px] border-l-[var(--os-coral)]">
      <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
        <span className="font-bold text-[var(--os-coral)]">
          Tooth #{log.toothFdi} · {log.kind.toUpperCase()}
          {log.code ? ` (${log.code})` : ''}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-[var(--os-ink-soft)]">{log.timestamp}</span>
          <button
            type="button"
            onClick={() => (editing ? setEditing(false) : startEdit())}
            className="px-1.5 py-0.5 rounded-md bg-[var(--os-card-2)] hover:bg-[var(--os-card-3)] text-[var(--os-ink-2)] inline-flex items-center gap-1 border border-[var(--os-line)] cursor-pointer"
            title="Edit 3D chart log"
          >
            <Edit3 className="w-2.5 h-2.5" />
            <span>{editing ? 'Cancel' : 'Edit'}</span>
          </button>
          <button
            type="button"
            onClick={() => deleteToothLog(patientId, log.toothFdi, log.id)}
            className="p-1 rounded-md bg-[var(--os-coral-soft)] hover:brightness-95 text-[var(--os-bad)] cursor-pointer"
            title="Delete 3D chart log"
          >
            <Trash2 className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="space-y-1.5 pt-1 text-[11px]">
          <div className="grid grid-cols-2 gap-1.5">
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as LogKind)}
              className={fieldClass}
            >
              {LOG_KINDS.map((k) => (
                <option key={k} value={k}>
                  {k.toUpperCase()}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="ICD/ADA code (optional)"
              className={fieldClass}
            />
          </div>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Finding or procedure title"
            className={fieldClass}
          />
          <textarea
            rows={2}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Clinical details..."
            className={fieldClass}
          />
          <button
            type="submit"
            className="px-2.5 py-1.5 rounded-lg bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)] font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Check className="w-3 h-3" /> Save 3D Log
          </button>
        </form>
      ) : (
        <>
          <p className="text-xs font-bold text-[var(--os-ink)]">{log.title}</p>
          <p className="text-[11px] text-[var(--os-ink-2)] leading-relaxed">{log.details}</p>
        </>
      )}
    </div>
  );
};

/** Editable SOAP / Tx clinical note card used in Patient 360 drawers. */
export const EditableSoapNoteCard: React.FC<{
  patientId: string;
  note: SoapNote;
}> = ({ patientId, note }) => {
  const updateSoapNote = useDentalStore((s) => s.updateSoapNote);
  const deleteSoapNote = useDentalStore((s) => s.deleteSoapNote);
  const [editing, setEditing] = useState(false);
  const [subjective, setSubjective] = useState(note.subjective);
  const [objective, setObjective] = useState(note.objective);
  const [assessment, setAssessment] = useState(note.assessment);
  const [plan, setPlan] = useState(note.plan);

  const startEdit = () => {
    setSubjective(note.subjective);
    setObjective(note.objective);
    setAssessment(note.assessment);
    setPlan(note.plan);
    setEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSoapNote(patientId, note.id, {
      subjective: subjective.trim(),
      objective: objective.trim(),
      assessment: assessment.trim(),
      plan: plan.trim(),
    });
    setEditing(false);
  };

  return (
    <div className="p-3 rounded-2xl bg-[var(--os-panel)] border border-[var(--os-line)] shadow-[var(--os-shadow)] space-y-1.5 border-l-[3px] border-l-[var(--os-good)] text-[11px]">
      <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[var(--os-good)]">
        <span className="flex items-center gap-1">
          <FileText className="w-3 h-3" /> SOAP / TX NOTE
        </span>
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[var(--os-ink-soft)]">{note.date}</span>
          <button
            type="button"
            onClick={() => (editing ? setEditing(false) : startEdit())}
            className="px-1.5 py-0.5 rounded-md bg-[var(--os-card-2)] hover:bg-[var(--os-card-3)] text-[var(--os-ink-2)] inline-flex items-center gap-1 font-mono border border-[var(--os-line)] cursor-pointer"
            title="Edit Tx / SOAP note"
          >
            <Edit3 className="w-2.5 h-2.5" />
            <span>{editing ? 'Cancel' : 'Edit'}</span>
          </button>
          <button
            type="button"
            onClick={() => deleteSoapNote(patientId, note.id)}
            className="p-1 rounded-md bg-[var(--os-coral-soft)] text-[var(--os-bad)] cursor-pointer"
            title="Delete Tx / SOAP note"
          >
            <Trash2 className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="space-y-1.5 pt-1">
          <input
            type="text"
            value={subjective}
            onChange={(e) => setSubjective(e.target.value)}
            placeholder="S: Subjective"
            className={fieldClass}
          />
          <input
            type="text"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            placeholder="O: Objective"
            className={fieldClass}
          />
          <input
            type="text"
            value={assessment}
            onChange={(e) => setAssessment(e.target.value)}
            placeholder="A: Assessment"
            className={fieldClass}
          />
          <input
            type="text"
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            placeholder="P: Treatment Plan"
            className={fieldClass}
          />
          <button
            type="submit"
            className="px-2.5 py-1.5 rounded-lg bg-[var(--os-good)] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Check className="w-3 h-3" /> Save Tx Note
          </button>
        </form>
      ) : (
        <>
          <p className="text-[var(--os-ink-2)]">
            <strong className="text-[var(--os-ink-soft)]">S:</strong> {note.subjective}
          </p>
          {note.objective && (
            <p className="text-[var(--os-ink-2)]">
              <strong className="text-[var(--os-ink-soft)]">O:</strong> {note.objective}
            </p>
          )}
          <p className="text-[var(--os-ink-2)]">
            <strong className="text-[var(--os-ink-soft)]">A:</strong> {note.assessment}
          </p>
          <p className="text-[var(--os-ink-2)]">
            <strong className="text-[var(--os-ink-soft)]">P:</strong> {note.plan}
          </p>
        </>
      )}
    </div>
  );
};

/** Editable Prescription (Rx) card used in Patient 360 drawers. */
export const EditablePrescriptionCard: React.FC<{
  patientId: string;
  rx: Prescription;
}> = ({ patientId, rx }) => {
  const updatePrescription = useDentalStore((s) => s.updatePrescription);
  const deletePrescription = useDentalStore((s) => s.deletePrescription);
  const [editing, setEditing] = useState(false);
  const [medication, setMedication] = useState(rx.medication);
  const [dosage, setDosage] = useState(rx.dosage);
  const [frequency, setFrequency] = useState(rx.frequency);
  const [duration, setDuration] = useState(rx.duration);
  const [instructions, setInstructions] = useState(rx.instructions);

  const startEdit = () => {
    setMedication(rx.medication);
    setDosage(rx.dosage);
    setFrequency(rx.frequency);
    setDuration(rx.duration);
    setInstructions(rx.instructions);
    setEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medication.trim()) return;
    updatePrescription(patientId, rx.id, {
      medication: medication.trim(),
      dosage: dosage.trim(),
      frequency: frequency.trim(),
      duration: duration.trim(),
      instructions: instructions.trim(),
    });
    setEditing(false);
  };

  return (
    <div className="p-3.5 rounded-2xl bg-[var(--os-panel)] border border-[var(--os-line)] shadow-[var(--os-shadow)] space-y-2 text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <Pill className="w-3.5 h-3.5 text-[var(--os-pharmacy-green)] shrink-0" />
            <span className="font-bold text-[var(--os-ink)] truncate">{rx.medication}</span>
          </div>
          {!editing && (
            <>
              <p className="text-[11px] text-[var(--os-ink-2)]">
                {rx.dosage} · {rx.frequency} · {rx.duration}
              </p>
              {rx.instructions && (
                <p className="text-[10px] text-[var(--os-ink-soft)]">{rx.instructions}</p>
              )}
            </>
          )}
        </div>
        <div className="text-right shrink-0 space-y-1">
          <div className="flex items-center justify-end gap-1.5">
            <span
              className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                rx.dispensed
                  ? 'bg-[var(--os-tile-2)] text-[var(--os-good)] border-[var(--os-good)]/30'
                  : 'bg-[var(--os-tile-3)] text-[var(--os-warn)] border-[var(--os-warn)]/30'
              }`}
            >
              {rx.dispensed ? 'Dispensed' : 'Pending'}
            </span>
            <button
              type="button"
              onClick={() => (editing ? setEditing(false) : startEdit())}
              className="px-1.5 py-0.5 rounded-md bg-[var(--os-card-2)] border border-[var(--os-line)] text-[10px] text-[var(--os-ink-2)] inline-flex items-center gap-1 cursor-pointer"
              title="Edit Rx"
            >
              <Edit3 className="w-2.5 h-2.5" />
              <span>{editing ? 'Cancel' : 'Edit'}</span>
            </button>
            <button
              type="button"
              onClick={() => deletePrescription(patientId, rx.id)}
              className="p-1 rounded-md bg-[var(--os-coral-soft)] text-[var(--os-bad)] cursor-pointer"
              title="Delete Rx"
            >
              <Trash2 className="w-2.5 h-2.5" />
            </button>
          </div>
          <p className="text-[10px] font-mono text-[var(--os-ink-soft)]">{rx.date}</p>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="space-y-1.5 pt-1 text-[11px]">
          <input
            type="text"
            required
            value={medication}
            onChange={(e) => setMedication(e.target.value)}
            placeholder="Medication name"
            className={fieldClass}
          />
          <div className="grid grid-cols-3 gap-1.5">
            <input
              type="text"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              placeholder="Dosage"
              className={fieldClass}
            />
            <input
              type="text"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              placeholder="Frequency"
              className={fieldClass}
            />
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Duration"
              className={fieldClass}
            />
          </div>
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Instructions (e.g. After meals)"
            className={fieldClass}
          />
          <button
            type="submit"
            className="px-2.5 py-1.5 rounded-lg bg-[var(--os-pharmacy-green)] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Check className="w-3 h-3" /> Save Rx
          </button>
        </form>
      )}
    </div>
  );
};

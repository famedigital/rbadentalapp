import React, { useState } from 'react';
import { Check, Edit3, FileText, Pill, Trash2 } from 'lucide-react';
import type { LogKind, Prescription, SoapNote, ToothLogEntry } from '../../types/dental';
import { useDentalStore } from '../../store/useDentalStore';

const LOG_KINDS: LogKind[] = ['symptom', 'diagnosis', 'treatment', 'note'];

/** Editable 3D tooth chart log card used in Patient 360 modals. */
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
    <div className="p-3 rounded-2xl glass-card space-y-1.5 border-l-2 border-l-sky-400">
      <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
        <span className="font-bold text-sky-300">
          Tooth #{log.toothFdi} • {log.kind.toUpperCase()}
          {log.code ? ` (${log.code})` : ''}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">{log.timestamp}</span>
          <button
            type="button"
            onClick={() => (editing ? setEditing(false) : startEdit())}
            className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 inline-flex items-center gap-1"
            title="Edit 3D chart log"
          >
            <Edit3 className="w-2.5 h-2.5" />
            <span>{editing ? 'Cancel' : 'Edit'}</span>
          </button>
          <button
            type="button"
            onClick={() => deleteToothLog(patientId, log.toothFdi, log.id)}
            className="p-1 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300"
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
              className="px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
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
              className="px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
            />
          </div>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Finding or procedure title"
            className="w-full px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
          />
          <textarea
            rows={2}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Clinical details..."
            className="w-full px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
          />
          <button
            type="submit"
            className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold inline-flex items-center gap-1"
          >
            <Check className="w-3 h-3" /> Save 3D Log
          </button>
        </form>
      ) : (
        <>
          <p className="text-xs font-bold text-slate-100">{log.title}</p>
          <p className="text-[11px] text-slate-300">{log.details}</p>
        </>
      )}
    </div>
  );
};

/** Editable SOAP / Tx clinical note card used in Patient 360 modals. */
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
    <div className="p-3 rounded-2xl glass-card space-y-1.5 border-l-2 border-l-emerald-400 text-[11px]">
      <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-emerald-300">
        <span className="flex items-center gap-1">
          <FileText className="w-3 h-3" /> SOAP / TX NOTE
        </span>
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-slate-500">{note.date}</span>
          <button
            type="button"
            onClick={() => (editing ? setEditing(false) : startEdit())}
            className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 inline-flex items-center gap-1 font-mono"
            title="Edit Tx / SOAP note"
          >
            <Edit3 className="w-2.5 h-2.5" />
            <span>{editing ? 'Cancel' : 'Edit'}</span>
          </button>
          <button
            type="button"
            onClick={() => deleteSoapNote(patientId, note.id)}
            className="p-1 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300"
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
            className="w-full px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
          />
          <input
            type="text"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            placeholder="O: Objective"
            className="w-full px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
          />
          <input
            type="text"
            value={assessment}
            onChange={(e) => setAssessment(e.target.value)}
            placeholder="A: Assessment"
            className="w-full px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
          />
          <input
            type="text"
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            placeholder="P: Treatment Plan"
            className="w-full px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
          />
          <button
            type="submit"
            className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold inline-flex items-center gap-1"
          >
            <Check className="w-3 h-3" /> Save Tx Note
          </button>
        </form>
      ) : (
        <>
          <p className="text-slate-200"><strong className="text-slate-400">S:</strong> {note.subjective}</p>
          {note.objective && (
            <p className="text-slate-200"><strong className="text-slate-400">O:</strong> {note.objective}</p>
          )}
          <p className="text-slate-200"><strong className="text-slate-400">A:</strong> {note.assessment}</p>
          <p className="text-slate-200"><strong className="text-slate-400">P:</strong> {note.plan}</p>
        </>
      )}
    </div>
  );
};

/** Editable Prescription (Rx) card used in Patient 360 modals. */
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
    <div className="p-3.5 rounded-2xl glass-card space-y-2 text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <Pill className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="font-bold text-white truncate">{rx.medication}</span>
          </div>
          {!editing && (
            <>
              <p className="text-[11px] text-slate-300">
                {rx.dosage} • {rx.frequency} • {rx.duration}
              </p>
              {rx.instructions && <p className="text-[10px] text-slate-400">{rx.instructions}</p>}
            </>
          )}
        </div>
        <div className="text-right shrink-0 space-y-1">
          <div className="flex items-center justify-end gap-1.5">
            <span
              className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                rx.dispensed
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-400/30'
              }`}
            >
              {rx.dispensed ? 'Dispensed' : 'Pending'}
            </span>
            <button
              type="button"
              onClick={() => (editing ? setEditing(false) : startEdit())}
              className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] text-slate-200 inline-flex items-center gap-1"
              title="Edit Rx"
            >
              <Edit3 className="w-2.5 h-2.5" />
              <span>{editing ? 'Cancel' : 'Edit'}</span>
            </button>
            <button
              type="button"
              onClick={() => deletePrescription(patientId, rx.id)}
              className="p-1 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300"
              title="Delete Rx"
            >
              <Trash2 className="w-2.5 h-2.5" />
            </button>
          </div>
          <p className="text-[10px] font-mono text-slate-500">{rx.date}</p>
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
            className="w-full px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
          />
          <div className="grid grid-cols-3 gap-1.5">
            <input
              type="text"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              placeholder="Dosage"
              className="px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
            />
            <input
              type="text"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              placeholder="Frequency"
              className="px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
            />
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Duration"
              className="px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
            />
          </div>
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Instructions (e.g. After meals)"
            className="w-full px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-white outline-none"
          />
          <button
            type="submit"
            className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold inline-flex items-center gap-1"
          >
            <Check className="w-3 h-3" /> Save Rx
          </button>
        </form>
      )}
    </div>
  );
};

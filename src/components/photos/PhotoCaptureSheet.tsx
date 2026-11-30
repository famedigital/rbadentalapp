import React, { useRef, useState } from 'react';
import { Camera, CheckCircle2, Trash2, Upload } from 'lucide-react';
import { BottomSheet } from '../layout/BottomSheet';
import { useDentalStore } from '../../store/useDentalStore';
import { RBA_OFFICERS } from '../../data/seedData';
import type { ClinicalPhoto, ClinicalPhotoSlot, DentalDepartment } from '../../types/dental';

const PHOTO_SLOTS: Array<{
  slot: ClinicalPhotoSlot;
  group: 'Extraoral (Face)' | 'Intraoral (Teeth Inside)';
  short: string;
}> = [
  { slot: 'Front (Extraoral)', group: 'Extraoral (Face)', short: 'Front Face' },
  { slot: 'Side Profile (Extraoral)', group: 'Extraoral (Face)', short: 'Side Profile' },
  { slot: 'Front Smile (Extraoral)', group: 'Extraoral (Face)', short: 'Front Smile' },
  { slot: 'Inside: Front Occlusion', group: 'Intraoral (Teeth Inside)', short: 'Front Bite' },
  { slot: 'Inside: Right Buccal', group: 'Intraoral (Teeth Inside)', short: 'Right Side' },
  { slot: 'Inside: Left Buccal', group: 'Intraoral (Teeth Inside)', short: 'Left Side' },
  { slot: 'Inside: Upper Occlusal', group: 'Intraoral (Teeth Inside)', short: 'Upper Arch' },
  { slot: 'Inside: Lower Occlusal', group: 'Intraoral (Teeth Inside)', short: 'Lower Arch' },
  { slot: 'Other Clinical Photo', group: 'Intraoral (Teeth Inside)', short: 'Other / Lesion' },
];

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const PhotoCaptureSheet: React.FC = () => {
  const open = useDentalStore((s) => s.photoSheetOpen);
  const close = useDentalStore((s) => s.closePhotoSheet);
  const patients = useDentalStore((s) => s.patients);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const addClinicalPhoto = useDentalStore((s) => s.addClinicalPhoto);
  const deleteClinicalPhoto = useDentalStore((s) => s.deleteClinicalPhoto);

  const patient = patients.find((p) => p.id === activePatientId) ?? patients[0];
  const photos = patient.photos ?? [];

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingSlot, setPendingSlot] = useState<ClinicalPhotoSlot>('Front (Extraoral)');
  const [department, setDepartment] = useState<DentalDepartment | 'Orthodontics' | 'General'>(
    'General'
  );
  const [notes, setNotes] = useState('');
  const [zoomPhoto, setZoomPhoto] = useState<ClinicalPhoto | null>(null);

  const triggerCapture = (slot: ClinicalPhotoSlot) => {
    setPendingSlot(slot);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImage(file);
    addClinicalPhoto(patient.id, {
      slot: pendingSlot,
      department,
      imageDataUrl: dataUrl,
      notes: notes.trim() || `${pendingSlot} clinical capture`,
      clinician: RBA_OFFICERS[0].split(' (')[0],
    });
    setNotes('');
  };

  return (
    <>
      <BottomSheet
        open={open}
        onClose={close}
        title="Clinical Photo Studio"
        subtitle={`${patient.rank} ${patient.name} • Universal 8-View Dental Series`}
        headerBadge={
          <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold">
            {photos.length} Photos
          </span>
        }
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="space-y-3">
          {/* Department Tag & Note */}
          <div className="grid grid-cols-2 gap-2">
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value as typeof department)}
              className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
            >
              <option value="General">General / All Depts</option>
              <option value="Orthodontics">Orthodontics</option>
              <option value="Endodontics">Endodontics</option>
              <option value="Oral Surgery (OMFS)">Oral Surgery</option>
              <option value="Prosthodontics">Prosthodontics</option>
              <option value="Implantology">Implantology</option>
              <option value="Periodontics">Periodontics</option>
              <option value="Restorative">Restorative</option>
              <option value="Pediatric & Family">Pediatric & Family</option>
            </select>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note..."
              className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500"
            />
          </div>

          {(['Extraoral (Face)', 'Intraoral (Teeth Inside)'] as const).map((group) => (
            <div key={group} className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                {group}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {PHOTO_SLOTS.filter((s) => s.group === group).map((item) => {
                  const existing = photos.find((p) => p.slot === item.slot);
                  return (
                    <div
                      key={item.slot}
                      className={`rounded-xl border overflow-hidden flex flex-col ${
                        existing
                          ? 'bg-slate-900 border-emerald-500/40'
                          : 'bg-slate-900/60 border-slate-800'
                      }`}
                    >
                      {existing ? (
                        <button
                          type="button"
                          onClick={() => setZoomPhoto(existing)}
                          className="h-20 w-full bg-slate-950 relative block"
                        >
                          <img
                            src={existing.imageDataUrl}
                            alt={item.short}
                            className="w-full h-full object-cover"
                          />
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 absolute top-1 right-1 bg-slate-950/80 rounded-full" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => triggerCapture(item.slot)}
                          className="h-20 w-full flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-amber-300 active:scale-95 transition"
                        >
                          <Camera className="w-5 h-5" />
                          <span className="text-[9px] font-semibold">Tap Camera</span>
                        </button>
                      )}

                      <div className="px-1.5 py-1 bg-slate-950/80 flex items-center justify-between gap-1">
                        <span className="text-[9px] font-bold text-slate-200 truncate">
                          {item.short}
                        </span>
                        <button
                          type="button"
                          onClick={() => triggerCapture(item.slot)}
                          aria-label={`Capture ${item.short}`}
                          className="text-amber-400 hover:text-amber-300 shrink-0"
                        >
                          <Upload className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </BottomSheet>

      {/* Fullscreen Photo Preview Modal */}
      {zoomPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex flex-col items-center justify-center p-4 gap-3"
          onClick={() => setZoomPhoto(null)}
        >
          <img
            src={zoomPhoto.imageDataUrl}
            alt={zoomPhoto.slot}
            className="max-w-full max-h-[75dvh] rounded-2xl border border-slate-700"
          />
          <div
            className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="text-xs font-bold text-amber-300">{zoomPhoto.slot}</p>
              <p className="text-[10px] text-slate-400">
                {zoomPhoto.department} • {zoomPhoto.timestamp}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                deleteClinicalPhoto(patient.id, zoomPhoto.id);
                setZoomPhoto(null);
              }}
              className="p-2 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

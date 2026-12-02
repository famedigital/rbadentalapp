import React, { useState } from 'react';
import { AlertTriangle, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { createEmptyRxDraft, type RxDraftItem } from '../../lib/medicationRegimen';

interface MultiRxComposerProps {
  items: RxDraftItem[];
  onChange: (items: RxDraftItem[]) => void;
}

const COMMON_EXTERNAL_CATALOG = [
  { name: 'Augmentin 625mg (Co-Amoxiclav)', genericName: 'Amoxicillin + Clavulanate', dosageForm: 'Tablet', stock: 0 },
  { name: 'Clindamycin 300mg', genericName: 'Clindamycin HCl', dosageForm: 'Capsule', stock: 0 },
  { name: 'Ketorolac 10mg', genericName: 'Ketorolac Tromethamine', dosageForm: 'Tablet', stock: 0 },
  { name: 'Omeprazole 20mg', genericName: 'Omeprazole', dosageForm: 'Capsule', stock: 0 },
];

export const MultiRxComposer: React.FC<MultiRxComposerProps> = ({ items, onChange }) => {
  const pharmacy = useDentalStore((s) => s.pharmacy);
  const [focusedRowId, setFocusedRowId] = useState<string | null>(null);

  const catalog = [
    ...pharmacy.map((p) => ({
      name: p.name,
      genericName: p.genericName,
      dosageForm: p.dosageForm,
      stock: p.stock,
      unit: p.unit,
    })),
    ...COMMON_EXTERNAL_CATALOG.filter(
      (ext) => !pharmacy.some((p) => p.name.toLowerCase() === ext.name.toLowerCase())
    ).map((ext) => ({ ...ext, unit: 'Units' })),
  ];

  const updateRow = (id: string, patch: Partial<RxDraftItem>) => {
    onChange(items.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRow = (id: string) => {
    if (items.length <= 1) return;
    onChange(items.filter((r) => r.id !== id));
  };

  const addRow = () => {
    onChange([...items, createEmptyRxDraft()]);
  };

  return (
    <div className="space-y-2.5">
      {items.map((row, idx) => {
        const q = row.medication.trim().toLowerCase();
        const suggestions = q
          ? catalog.filter(
              (c) =>
                c.name.toLowerCase().includes(q) ||
                c.genericName.toLowerCase().includes(q)
            )
          : catalog.slice(0, 6);

        const exactMatch = catalog.find(
          (c) => c.name.toLowerCase() === q
        );
        const isZeroStock =
          q.length > 0 && (!exactMatch || exactMatch.stock <= 0);

        return (
          <div
            key={row.id}
            className="p-3 rounded-2xl bg-[var(--os-panel)] border border-[var(--os-line)] space-y-2 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--os-ink-soft)]">
                Medicine #{idx + 1}
              </span>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  className="p-1 rounded-lg bg-[#fee2e2] text-[#991b1b] cursor-pointer"
                  title="Remove medicine"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Typeahead Medicine Input + Dropdown */}
            <div className="relative">
              <input
                type="text"
                required
                value={row.medication}
                onFocus={() => setFocusedRowId(row.id)}
                onBlur={() => setTimeout(() => setFocusedRowId((cur) => (cur === row.id ? null : cur)), 180)}
                onChange={(e) => {
                  const val = e.target.value;
                  const match = catalog.find((c) => c.name.toLowerCase() === val.trim().toLowerCase());
                  updateRow(row.id, {
                    medication: val,
                    buyExternal: match ? match.stock <= 0 : row.buyExternal,
                  });
                }}
                placeholder="Type medicine name (e.g. Amoxicillin, Augmentin, Ibuprofen)..."
                className="w-full px-3 py-2 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] font-semibold text-[var(--os-ink)] focus:outline-none focus:border-[var(--os-ink)]"
              />

              {focusedRowId === row.id && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-2xl bg-[var(--os-panel)] border border-[var(--os-line-2)] shadow-[var(--os-shadow-lg)] max-h-48 overflow-y-auto p-1 space-y-0.5">
                  {suggestions.map((sug) => (
                    <button
                      key={sug.name}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        updateRow(row.id, {
                          medication: sug.name,
                          dosage: `1 ${sug.dosageForm}`,
                          buyExternal: sug.stock <= 0,
                          instructions:
                            sug.stock <= 0
                              ? 'Out of stock in hospital pharmacy — Buy externally.'
                              : row.instructions,
                        });
                        setFocusedRowId(null);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[var(--os-card-2)] text-left flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[var(--os-ink)] truncate">{sug.name}</p>
                        <p className="text-[10px] text-[var(--os-ink-soft)] truncate">{sug.genericName}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold shrink-0 ${
                          sug.stock > 0
                            ? 'bg-[#dcfce7] text-[#166534]'
                            : 'bg-[#fee2e2] text-[#991b1b]'
                        }`}
                      >
                        {sug.stock > 0 ? `Stock: ${sug.stock}` : 'Stock: 0 (Buy)'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Stock === 0 Prompt with "Buy Externally" Option */}
            {isZeroStock && (
              <div className="p-2 rounded-xl bg-[#fef3c7] border border-[#f59e0b]/40 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#92400e]">
                <span className="font-bold inline-flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Stock is 0 in Hospital Pharmacy — Ask patient to buy?
                </span>
                <label className="inline-flex items-center gap-1.5 font-extrabold cursor-pointer bg-white px-2 py-0.5 rounded-lg border border-[#f59e0b]/40">
                  <input
                    type="checkbox"
                    checked={row.buyExternal}
                    onChange={(e) =>
                      updateRow(row.id, {
                        buyExternal: e.target.checked,
                        instructions: e.target.checked
                          ? 'Out of stock at hospital — Buy externally.'
                          : 'Complete full course.',
                      })
                    }
                  />
                  <ShoppingBag className="w-3 h-3" />
                  Buy Outside
                </label>
              </div>
            )}

            <div className="grid grid-cols-3 gap-1.5">
              <input
                type="text"
                value={row.dosage}
                onChange={(e) => updateRow(row.id, { dosage: e.target.value })}
                placeholder="Dosage"
                className="px-2 py-1.5 rounded-lg bg-[var(--os-card-2)] border border-[var(--os-line)]"
              />
              <input
                type="text"
                value={row.frequency}
                onChange={(e) => updateRow(row.id, { frequency: e.target.value })}
                placeholder="Frequency"
                className="px-2 py-1.5 rounded-lg bg-[var(--os-card-2)] border border-[var(--os-line)]"
              />
              <input
                type="text"
                value={row.duration}
                onChange={(e) => updateRow(row.id, { duration: e.target.value })}
                placeholder="Duration"
                className="px-2 py-1.5 rounded-lg bg-[var(--os-card-2)] border border-[var(--os-line)]"
              />
            </div>

            <input
              type="text"
              value={row.instructions}
              onChange={(e) => updateRow(row.id, { instructions: e.target.value })}
              placeholder="Patient instructions..."
              className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--os-card-2)] border border-[var(--os-line)]"
            />
          </div>
        );
      })}

      <button
        type="button"
        onClick={addRow}
        className="w-full py-2 rounded-xl border border-dashed border-[var(--os-line-2)] bg-[var(--os-card-2)] text-xs font-bold text-[var(--os-ink)] inline-flex items-center justify-center gap-1.5 hover:bg-[var(--os-panel)] cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" />
        Add Another Medicine
      </button>
    </div>
  );
};

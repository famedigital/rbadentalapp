import { PharmacyView } from '../../components/pharmacy/PharmacyView';
import { useHospitalStore } from '../../store/useHospitalStore';

export function PharmacyDashboard() {
  const products = useHospitalStore((s) => s.products);
  const batches = useHospitalStore((s) => s.batches);
  const rx = useHospitalStore((s) => s.prescriptions.filter((r) => !r.dispensed));
  const low = batches.filter((b) => {
    const p = products.find((x) => x.id === b.productId);
    return p && b.qty <= p.reorderLevel;
  });
  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl p-3.5">
          <p className="text-[10px] uppercase tracking-wide text-slate-400">Pending Rx (Hospital)</p>
          <p className="text-2xl font-extrabold text-sky-300">{rx.length}</p>
        </div>
        <div className="glass-card rounded-2xl p-3.5">
          <p className="text-[10px] uppercase tracking-wide text-slate-400">Low Stock Alerts</p>
          <p className="text-2xl font-extrabold text-amber-300">{low.length}</p>
        </div>
        <div className="glass-card rounded-2xl p-3.5">
          <p className="text-[10px] uppercase tracking-wide text-slate-400">Active SKUs</p>
          <p className="text-2xl font-extrabold text-emerald-300">{products.length}</p>
        </div>
      </div>
      <div className="rounded-2xl bg-[#070b14] text-white p-2 sm:p-3 border border-white/10">
        <PharmacyView />
      </div>
    </div>
  );
}

export function PharmacyProductsPage() {
  const products = useHospitalStore((s) => s.products);
  return (
    <div className="space-y-3">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Formulary Products</h1>
      {products.map((p) => (
        <div key={p.id} className="glass-card rounded-2xl p-4 flex justify-between items-center gap-3">
          <div>
            <p className="font-bold text-white">{p.name}</p>
            <p className="text-xs text-slate-400">
              {p.sku} · {p.barcode}
              {p.controlled ? ' · CONTROLLED' : ''}
            </p>
          </div>
          <p className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
            Reorder ≤ {p.reorderLevel}
          </p>
        </div>
      ))}
    </div>
  );
}

export function PharmacyPurchasePage() {
  const pos = useHospitalStore((s) => s.purchaseOrders);
  const receivePo = useHospitalStore((s) => s.receivePo);
  return (
    <div className="space-y-3">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Purchase / GRN</h1>
      {pos.map((po) => (
        <div key={po.id} className="glass-card rounded-2xl p-4 flex justify-between items-center gap-3">
          <div>
            <p className="font-bold text-white">{po.supplierName}</p>
            <p className="text-xs text-slate-400">
              {po.status} · {po.lines.length} lines
            </p>
          </div>
          {po.status !== 'received' && (
            <button type="button" className="hm-btn text-xs" onClick={() => receivePo(po.id)}>
              Receive GRN
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export function PharmacyStockPage() {
  const batches = useHospitalStore((s) => s.batches);
  const products = useHospitalStore((s) => s.products);
  const sorted = [...batches].sort((a, b) => a.expiry.localeCompare(b.expiry));
  return (
    <div className="space-y-3">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Stock (FEFO)</h1>
      {sorted.map((b) => {
        const p = products.find((x) => x.id === b.productId);
        return (
          <div key={b.id} className="glass-card rounded-2xl p-4 flex justify-between items-center">
            <div>
              <p className="font-bold text-white">{p?.name}</p>
              <p className="text-xs text-slate-400">
                {b.batchNo} · exp {b.expiry}
              </p>
            </div>
            <p className="font-extrabold text-sky-300">{b.qty}</p>
          </div>
        );
      })}
    </div>
  );
}

export function PharmacyDispensePage() {
  return (
    <div className="rounded-2xl bg-[#070b14] text-white p-2 sm:p-3 border border-white/10">
      <PharmacyView />
    </div>
  );
}

export function PharmacyReportsPage() {
  const batches = useHospitalStore((s) => s.batches);
  const products = useHospitalStore((s) => s.products);
  const near = batches.filter((b) => b.expiry <= '2027-01-01');
  const controlled = products.filter((p) => p.controlled);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Pharmacy Reports</h1>
      <div className="glass-card rounded-2xl p-4">
        <p className="font-bold text-white">Near Expiry</p>
        <p className="text-sm text-slate-400">{near.length} batches before 2027-01</p>
      </div>
      <div className="glass-card rounded-2xl p-4">
        <p className="font-bold text-white">Controlled Register</p>
        <p className="text-sm text-slate-400">{controlled.length} controlled SKUs</p>
      </div>
    </div>
  );
}

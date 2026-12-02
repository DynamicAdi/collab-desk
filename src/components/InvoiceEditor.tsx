'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { callApi } from './Form';

export type InvoiceItem = { desc: string; sac: string; qty: number; rate: number };
export type InvoiceDraft = { items: InvoiceItem[]; taxRate: number; issueDate: string; dueDate: string; notes: string };
const fmt = (v: number) => '₹' + (Math.round(v * 100) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Draft invoice editor — line items, tax, dates, notes. Saves via PATCH /api/invoices/[id]. */
export function InvoiceEditor({ id, initial, sac, intra, registered, onChange }: { id: string; initial: InvoiceDraft; sac: string; intra: boolean; registered: boolean; onChange?: (draft: InvoiceDraft) => void }) {
  const router = useRouter();
  const [items, setItems] = useState<InvoiceItem[]>(initial.items.length ? initial.items : [{ desc: '', sac, qty: 1, rate: 0 }]);
  const [tax, setTax] = useState(initial.taxRate), [issueDate, setIssue] = useState(initial.issueDate), [dueDate, setDue] = useState(initial.dueDate), [notes, setNotes] = useState(initial.notes);
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const set = (i: number, k: keyof InvoiceItem, v: string) => setItems(xs => xs.map((x, j) => (j === i ? { ...x, [k]: k === 'qty' || k === 'rate' ? +v || 0 : v } : x)));
  useEffect(() => onChange?.({ items, taxRate: tax, issueDate, dueDate, notes }), [items, tax, issueDate, dueDate, notes, onChange]);
  const sub = Math.round(items.reduce((s, i) => s + i.qty * i.rate, 0) * 100) / 100;
  const t = registered ? Math.round((sub * tax + Number.EPSILON) * 100) / 100 : 0;
  const cgst = intra ? Math.round(t / 2 * 100) / 100 : 0, sgst = intra ? Math.round((t - cgst) * 100) / 100 : 0, igst = intra ? 0 : t;
  const save = async () => {
    setBusy(true); setMsg({});
    const r = await callApi(`/api/invoices/${id}`, 'PATCH', { items, taxRate: tax, issueDate, dueDate, notes });
    setBusy(false); setMsg(r.error ? { err: r.error } : { ok: 'Saved' }); if (!r.error) router.refresh();
    return !r.error;
  };
  return (
    <div className="stackg">
      <div className="li">
        {items.map((it, i) => (
          <div key={i} className="g3" style={{ gridTemplateColumns: 'minmax(0,3fr) minmax(0,1fr) 70px minmax(0,1.2fr) 40px', alignItems: 'end', marginBottom: 8 }}>
            <label className="f">{i === 0 && 'Description'}<input value={it.desc} onChange={e => set(i, 'desc', e.target.value)} placeholder="e.g. 1 Instagram reel" /></label>
            <label className="f">{i === 0 && 'SAC'}<input value={it.sac} onChange={e => set(i, 'sac', e.target.value)} /></label>
            <label className="f">{i === 0 && 'Qty'}<input value={it.qty} inputMode="decimal" onChange={e => set(i, 'qty', e.target.value)} /></label>
            <label className="f">{i === 0 && 'Rate (₹)'}<input value={it.rate} inputMode="decimal" onChange={e => set(i, 'rate', e.target.value)} /></label>
            <button type="button" className="btn s d" aria-label="Remove line" onClick={() => setItems(xs => xs.filter((_, j) => j !== i))}>✕</button>
          </div>))}
        <button type="button" className="btn s" onClick={() => setItems(xs => [...xs, { desc: '', sac, qty: 1, rate: 0 }])}>+ Line item</button>
      </div>
      <div className="g2">
        <label className="f">GST %{!registered && <span className="opt"> (add your GSTIN in Settings to charge GST)</span>}<select value={tax} onChange={e => setTax(+e.target.value)} disabled={!registered}>{[0, 5, 12, 18, 28].map(x => <option key={x} value={x}>{x}%</option>)}</select></label>
        <label className="f">Invoice date<input type="date" value={issueDate} onChange={e => setIssue(e.target.value)} /></label>
        <label className="f">Due date<input type="date" value={dueDate} onChange={e => setDue(e.target.value)} /></label>
        <label className="f full">Note on invoice <span className="opt">(optional)</span><textarea value={notes} onChange={e => setNotes(e.target.value)} style={{ minHeight: 60 }} placeholder="e.g. PO number, usage rights" /></label>
      </div>
      <dl className="kv soft" style={{ padding: 14 }}><dt>Taxable value</dt><dd>{fmt(sub)}</dd>{registered && tax > 0 && (intra ? <><dt>CGST {tax / 2}%</dt><dd>{fmt(cgst)}</dd><dt>SGST {tax / 2}%</dt><dd>{fmt(sgst)}</dd></> : <><dt>IGST {tax}%</dt><dd>{fmt(igst)}</dd></>)}<dt><b>Total</b></dt><dd><b>{fmt(sub + t)}</b></dd></dl>
      <div className="acts">
        <button type="button" className="btn" disabled={busy} onClick={save}>Save draft</button>
        <button type="button" className="btn p" disabled={busy} onClick={async () => {
          if (!window.confirm('Issue this invoice? It gets a number and can no longer be edited.')) return;
          if (!(await save())) return;
          setBusy(true); const r = await callApi(`/api/invoices/${id}/issue`, 'POST'); setBusy(false);
          setMsg(r.error ? { err: r.error } : { ok: r.message as string }); router.refresh();
        }}>Issue invoice</button>
        {msg.ok && <span className="msg ok" style={{ margin: 0 }}>{msg.ok}</span>}{msg.err && <span className="msg err" style={{ margin: 0 }}>{msg.err}</span>}
      </div>
    </div>
  );
}

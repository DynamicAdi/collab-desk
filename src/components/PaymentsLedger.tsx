'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, CalendarDays, ExternalLink, FileCheck2, Landmark, X } from 'lucide-react';
import { callApi } from './Form';
import { PaymentStatusTag } from './PayTag';

type Status = 'CONFIRMED' | 'TO_CHECK' | 'FAILED';
type PaymentRecord = {
  id: string;
  amount: string;
  kind: string;
  date: string;
  status: Status;
  note: string;
  proofUrl: string;
  byBrand: boolean;
  brandName: string;
  collabName: string;
  collabUrl: string;
  invoiceNumber: string;
  invoiceUrl: string;
};
type OutstandingCollab = {
  id: string;
  brandName: string;
  name: string;
  amount: string;
  paid: string;
  balance: string;
  days: number;
};
const FILTERS: { key: 'all' | Status; label: string }[] = [
  { key: 'all', label: 'All payments' },
  { key: 'CONFIRMED', label: 'Received' },
  { key: 'TO_CHECK', label: 'Pending' },
  { key: 'FAILED', label: 'Not received' },
];

export function PaymentsLedger({ initial, outstanding }: { initial: PaymentRecord[]; outstanding: OutstandingCollab[] }) {
  const router = useRouter();
  const [records, setRecords] = useState(initial);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['key']>('all');
  const [selectedId, setSelectedId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const selected = records.find(record => record.id === selectedId);
  const shown = records.filter(record => filter === 'all' || record.status === filter);

  useEffect(() => setRecords(initial), [initial]);
  useEffect(() => {
    if (!selectedId) return;
    const previous = document.body.style.overflow;
    const onKeyDown = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') setSelectedId(''); };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedId]);

  const updateStatus = async (status: Status) => {
    if (!selected || status === selected.status) return;
    setBusy(true);
    setError('');
    const result = await callApi(`/api/payments/${selected.id}`, 'PATCH', { status });
    setBusy(false);
    if (result.error) { setError(result.error); return; }
    setRecords(current => current.map(record => record.id === selected.id ? { ...record, status } : record));
    router.refresh();
  };

  const remove = async () => {
    if (!selected || !window.confirm('Remove this payment record?')) return;
    setBusy(true);
    setError('');
    const result = await callApi(`/api/payments/${selected.id}`, 'DELETE');
    setBusy(false);
    if (result.error) { setError(result.error); return; }
    setRecords(current => current.filter(record => record.id !== selected.id));
    setSelectedId('');
    router.refresh();
  };

  return (
    <>
      <section className="payment-section">
        <div className="section-heading"><div><h2>Payment activity</h2><p>Open a payment to review proof, update its status or see the linked invoice.</p></div></div>
        <div className="chips payment-filters" role="group" aria-label="Filter payments">
          {FILTERS.map(item => <button key={item.key} type="button" className={`chip ${filter === item.key ? 'on' : ''}`} aria-pressed={filter === item.key} onClick={() => setFilter(item.key)}>{item.label}</button>)}
        </div>
        {shown.length ? (
          <div className="payment-ledger">
            {shown.map(record => (
              <button type="button" className="payment-ledger-row" key={record.id} onClick={() => { setError(''); setSelectedId(record.id); }}>
                <span className="payment-icon"><Landmark size={17} /></span>
                <span className="payment-row-main"><strong>{record.brandName}</strong><small>{record.collabName} · {record.kind} · {record.date}</small></span>
                <span className="payment-row-amount">{record.amount}</span>
                <PaymentStatusTag status={record.status} />
                <ArrowUpRight size={16} className="payment-row-arrow" />
              </button>
            ))}
          </div>
        ) : <div className="empty">{records.length ? 'No payments match this filter.' : 'No payment records yet. Add payments from a collaboration to see them here.'}</div>}
      </section>

      <section className="payment-section">
        <div className="section-heading"><div><h2>Outstanding collaborations</h2><p>Balances still due across active campaigns.</p></div></div>
        {outstanding.length ? (
          <div className="payment-ledger">
            {outstanding.map(item => (
              <a className="payment-ledger-row outstanding-row" key={item.id} href={`/dashboard/collabs/${item.id}`}>
                <span className="payment-icon"><CalendarDays size={17} /></span>
                <span className="payment-row-main"><strong>{item.brandName}</strong><small>{item.name} · {item.days} day{item.days === 1 ? '' : 's'} since collab date</small></span>
                <span className="payment-row-amount">{item.balance}<small>{item.paid} received of {item.amount}</small></span>
                <span className="tag t-due">Balance due</span><ArrowUpRight size={16} className="payment-row-arrow" />
              </a>
            ))}
          </div>
        ) : <div className="empty">All collaboration balances are settled.</div>}
      </section>

      {selected && (
        <div className="drawer-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedId(''); }}>
          <aside className="detail-drawer" role="dialog" aria-modal="true" aria-labelledby="payment-detail-title">
            <header className="drawer-header">
              <div><span className="drawer-kicker">PAYMENT DETAILS</span><h2 id="payment-detail-title">{selected.amount}</h2><p>{selected.brandName} · {selected.collabName}</p></div>
              <button type="button" className="icon-btn" aria-label="Close details" onClick={() => setSelectedId('')}><X size={19} /></button>
            </header>
            <div className="drawer-scroll">
              <section className="drawer-section">
                <div className="drawer-section-heading"><h3>Payment status</h3><PaymentStatusTag status={selected.status} /></div>
                <label className="f">Update status<select value={selected.status} disabled={busy} onChange={event => void updateStatus(event.target.value as Status)}>
                  <option value="CONFIRMED">Received</option><option value="TO_CHECK">Pending</option><option value="FAILED">Not received</option>
                </select></label>
                <dl className="detail-kv">
                  <dt>Type</dt><dd>{selected.kind}</dd>
                  <dt>Payment date</dt><dd>{selected.date}</dd>
                  <dt>Added by</dt><dd>{selected.byBrand ? 'Brand' : 'Workspace'}</dd>
                  <dt>Reference</dt><dd>{selected.note || 'Not provided'}</dd>
                </dl>
              </section>
              {selected.proofUrl && <section className="drawer-section">
                <div className="drawer-section-heading"><h3>Payment proof</h3><a className="btn s" href={selected.proofUrl} target="_blank" rel="noopener noreferrer">Open <ExternalLink size={13} /></a></div>
                <a className="payment-proof-preview" href={selected.proofUrl} target="_blank" rel="noopener noreferrer"><img src={selected.proofUrl} alt="Uploaded payment proof" /></a>
              </section>}
              <section className="drawer-section">
                <h3>Related records</h3>
                <div className="related-record-links">
                  <a href={selected.collabUrl}><FileCheck2 size={16} /> Open collaboration <ArrowUpRight size={14} /></a>
                  {selected.invoiceUrl && <a href={selected.invoiceUrl}><FileCheck2 size={16} /> Invoice {selected.invoiceNumber} <ArrowUpRight size={14} /></a>}
                </div>
              </section>
              {error && <p className="msg err" role="alert">{error}</p>}
              <button type="button" className="btn s d" disabled={busy} onClick={() => void remove()}>Remove payment record</button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

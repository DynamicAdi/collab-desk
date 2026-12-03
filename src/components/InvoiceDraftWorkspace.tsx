'use client';

import { useState } from 'react';
import { ApiButton } from './Form';
import { InvoiceEditor, type InvoiceDraft, type InvoiceItem } from './InvoiceEditor';
import { fmtDate } from '@/lib/util';

type PreviewParty = { name: string; address: string; gstin: string };
const currency = (amount: number) => '₹' + (Math.round(amount * 100) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const round2 = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;

function LivePreview({ number, seller, buyer, draft, intra, registered, placeOfSupply }: {
  number: string | null;
  seller: PreviewParty;
  buyer: PreviewParty;
  draft: InvoiceDraft;
  intra: boolean;
  registered: boolean;
  placeOfSupply: string;
}) {
  const items = draft.items;
  const subtotal = round2(items.reduce((sum, item) => sum + Math.max(0, item.qty) * Math.max(0, item.rate), 0));
  const taxRate = registered ? Math.max(0, draft.taxRate) : 0;
  const tax = round2(subtotal * taxRate / 100);
  const cgst = intra ? round2(tax / 2) : 0;
  const sgst = intra ? round2(tax - cgst) : 0;
  const igst = intra ? 0 : tax;
  const total = round2(subtotal + tax);
  const rows: InvoiceItem[] = items.length ? items : [{ desc: '', sac: '', qty: 1, rate: 0 }];

  return (
    <section className="invoice-preview-shell" aria-label="Live invoice preview">
      <div className="invoice-preview-toolbar"><span>LIVE PREVIEW</span><span className="tag t-draft">Draft</span></div>
      <article className="invoice-live-paper">
        <header className="invoice-live-header">
          <div><span className="invoice-live-kicker">INVOICE</span><h2>{number || 'Draft invoice'}</h2><span className="invoice-live-draft">DRAFT — NOT YET ISSUED</span></div>
          <dl><dt>Invoice date</dt><dd>{fmtDate(draft.issueDate)}</dd><dt>Due date</dt><dd>{fmtDate(draft.dueDate)}</dd></dl>
        </header>
        <div className="invoice-live-parties">
          <section><span>FROM</span><strong>{seller.name || 'Your business'}</strong><p>{seller.address || 'Add business details in Settings'}</p>{seller.gstin && <small>GSTIN: {seller.gstin}</small>}</section>
          <section><span>BILL TO</span><strong>{buyer.name}</strong><p>{buyer.address || 'Billing address not added'}</p>{buyer.gstin && <small>GSTIN: {buyer.gstin}</small>}</section>
        </div>
        <p className="invoice-live-place">Place of supply: {placeOfSupply || '—'}</p>
        <div className="invoice-live-table-wrap">
          <table className="invoice-live-table">
            <thead><tr><th>Description</th><th>SAC</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
            <tbody>{rows.map((item, index) => <tr key={index}><td>{item.desc || <span className="invoice-live-placeholder">Line item description</span>}</td><td>{item.sac || '—'}</td><td>{item.qty}</td><td>{currency(item.rate)}</td><td>{currency(item.qty * item.rate)}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="invoice-live-totals">
          <div><span>Taxable value</span><b>{currency(subtotal)}</b></div>
          {cgst > 0 && <div><span>CGST @ {taxRate / 2}%</span><b>{currency(cgst)}</b></div>}
          {sgst > 0 && <div><span>SGST @ {taxRate / 2}%</span><b>{currency(sgst)}</b></div>}
          {igst > 0 && <div><span>IGST @ {taxRate}%</span><b>{currency(igst)}</b></div>}
          <div className="invoice-live-total"><span>Total</span><b>{currency(total)}</b></div>
        </div>
        {draft.notes && <section className="invoice-live-notes"><span>NOTES</span><p>{draft.notes}</p></section>}
        <footer className="invoice-live-footer">Amounts and tax update as you edit the draft.</footer>
      </article>
    </section>
  );
}

export function InvoiceDraftWorkspace({ id, number, initial, sac, intra, registered, placeOfSupply, seller, buyer }: {
  id: string;
  number: string | null;
  initial: InvoiceDraft;
  sac: string;
  intra: boolean;
  registered: boolean;
  placeOfSupply: string;
  seller: PreviewParty;
  buyer: PreviewParty;
}) {
  const [preview, setPreview] = useState<InvoiceDraft>(() => ({
    ...initial,
    items: initial.items.length ? initial.items : [{ desc: '', sac, qty: 1, rate: 0 }],
  }));
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  return (
    <>
      <div className="chips invoice-mobile-tabs" role="tablist" aria-label="Draft view">
        <button type="button" role="tab" aria-selected={mobileView === 'edit'} className={`chip ${mobileView === 'edit' ? 'on' : ''}`} onClick={() => setMobileView('edit')}>Edit draft</button>
        <button type="button" role="tab" aria-selected={mobileView === 'preview'} className={`chip ${mobileView === 'preview' ? 'on' : ''}`} onClick={() => setMobileView('preview')}>Live preview</button>
      </div>
      <div className={`cols invoice-draft-workspace ${mobileView === 'preview' ? 'is-mobile-preview' : 'is-mobile-edit'}`}>
        <LivePreview number={number} seller={seller} buyer={buyer} draft={preview} intra={intra} registered={registered} placeOfSupply={placeOfSupply} />
        <div className="stackg invoice-editor-column">
          <section className="box"><h2>Edit draft</h2>
            <p className="small muted" style={{ marginTop: -6, marginBottom: 12 }}>Changes appear in the preview immediately. Save draft to persist them.</p>
            <InvoiceEditor id={id} sac={sac} intra={intra} registered={registered} initial={initial} onChange={setPreview} />
          </section>
          <ApiButton url={`/api/invoices/${id}`} method="DELETE" confirm="Delete this draft?" className="btn s d">Delete draft</ApiButton>
        </div>
      </div>
    </>
  );
}

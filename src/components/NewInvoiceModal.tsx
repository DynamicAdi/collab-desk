'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, FilePlus2, X } from 'lucide-react';
import { ApiForm } from './Form';

type CollabOption = { id: string; name: string; brandName: string };
type BrandOption = { id: string; name: string };

export function NewInvoiceModal({ collabs, brands }: { collabs: CollabOption[]; brands: BrandOption[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [source, setSource] = useState<'collab' | 'brand'>(collabs.length ? 'collab' : 'brand');
  const canCreate = source === 'collab' ? collabs.length > 0 : brands.length > 0;

  return (
    <>
      <button type="button" className="btn p" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <FilePlus2 size={17} /> Create invoice
      </button>
      <dialog
        ref={dialog}
        className="modal"
        aria-labelledby="new-invoice-title"
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="modal-panel">
          <div className="modal-header">
            <div>
              <span className="modal-icon"><FilePlus2 size={18} /></span>
              <span className="modal-kicker">INVOICE WORKFLOW</span>
              <h2 id="new-invoice-title">Create an invoice</h2>
              <p className="modal-description">Start with a collaboration or bill a brand directly. You can review line items and tax before issuing.</p>
            </div>
            <button type="button" className="icon-btn modal-close" aria-label="Close dialog" onClick={() => dialog.current?.close()}>
              <X size={18} />
            </button>
          </div>
          {brands.length ? (
            <ApiForm url="/api/invoices" className="g2" onDone={() => dialog.current?.close()}>
              <div className="full">
                <span className="f">Create from</span>
                <div className="chips invoice-source-tabs" role="tablist" aria-label="Invoice source">
                  <button type="button" role="tab" aria-selected={source === 'collab'} className={`chip ${source === 'collab' ? 'on' : ''}`} onClick={() => setSource('collab')}>Collaboration</button>
                  <button type="button" role="tab" aria-selected={source === 'brand'} className={`chip ${source === 'brand' ? 'on' : ''}`} onClick={() => setSource('brand')}>Brand only</button>
                </div>
              </div>
              {source === 'collab' && collabs.length ? (
                <>
                  <label className="f full">Collaboration<select name="collabId" required defaultValue=""><option value="" disabled>Select a collaboration</option>{collabs.map(c => <option key={c.id} value={c.id}>{c.name} · {c.brandName}</option>)}</select></label>
                  <p className="small muted full">Brand details and the uninvoiced collaboration amount will be filled in for you.</p>
                </>
              ) : source === 'brand' ? (
                <label className="f full">Brand<select name="brandId" required defaultValue=""><option value="" disabled>Select a brand</option>{brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
              ) : (
                <p className="note full">Add a collaboration first, or switch to brand-only invoicing.</p>
              )}
              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => dialog.current?.close()}>Cancel</button>
                {canCreate
                  ? <button className="btn p">Continue to draft <ArrowUpRight size={16} /></button>
                  : <Link className="btn p" href="/dashboard/collabs">Create a collaboration <ArrowUpRight size={15} /></Link>}
              </div>
            </ApiForm>
          ) : (
            <div className="modal-empty">
              <p>Add a brand before creating an invoice. Business and tax details can be completed in the draft editor.</p>
              <Link className="btn p" href="/dashboard/brands">Add a brand <ArrowUpRight size={15} /></Link>
              <button type="button" className="btn" onClick={() => dialog.current?.close()}>Close</button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

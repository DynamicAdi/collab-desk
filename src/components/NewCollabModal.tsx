'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { BriefcaseBusiness, ArrowUpRight, X } from 'lucide-react';
import { ApiForm } from './Form';
import { CO_ST } from '@/lib/util';

type BrandOption = { id: string; name: string };

export function NewCollabModal({ brands, today }: { brands: BrandOption[]; today: string }) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="btn p" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <BriefcaseBusiness size={17} /> New collab
      </button>
      <dialog
        ref={dialog}
        className="modal"
        aria-labelledby="new-collab-title"
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="modal-panel">
          <div className="modal-header">
            <div>
              <span className="modal-icon"><BriefcaseBusiness size={18} /></span>
              <span className="modal-kicker">CAMPAIGN WORKSPACE</span>
              <h2 id="new-collab-title">Create a collaboration</h2>
              <p className="modal-description">Set the brand, campaign scope, schedule and agreed fee.</p>
            </div>
            <button type="button" className="icon-btn modal-close" aria-label="Close dialog" onClick={() => dialog.current?.close()}>
              <X size={18} />
            </button>
          </div>
          {brands.length ? (
            <ApiForm url="/api/collabs" className="g2" onDone={() => dialog.current?.close()}>
              <label className="f full">Brand<select name="brandId" required defaultValue={brands[0].id}>{brands.map(brand => <option key={brand.id} value={brand.id}>{brand.name}</option>)}</select><Link href="/dashboard/brands" className="small">Add a new brand</Link></label>
              <label className="f full">Collaboration name<input name="name" required maxLength={160} placeholder="e.g. Earbuds launch reel" /></label>
              <label className="f">Campaign date<input type="date" name="date" defaultValue={today} required /></label>
              <label className="f">Status<select name="status" defaultValue="IN_PROGRESS">{Object.entries(CO_ST).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
              <label className="f full">Agreed fee (₹, before GST)<input name="amount" type="number" min="0" step="0.01" inputMode="decimal" placeholder="0.00" /></label>
              <label className="f full">Brief &amp; key messages<textarea name="brief" maxLength={5000} placeholder="Deliverables, talking points, tags, links, deadlines and anything to avoid" /></label>
              <p className="small muted full">Payment follow-up days are counted from the campaign date.</p>
              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => dialog.current?.close()}>Cancel</button>
                <button className="btn p">Create collaboration</button>
              </div>
            </ApiForm>
          ) : (
            <div className="modal-empty">
              <p>Add a brand before starting a collaboration. Its billing and contact details can be reused across campaigns.</p>
              <Link className="btn p" href="/dashboard/brands">Add a brand <ArrowUpRight size={15} /></Link>
              <button type="button" className="btn" onClick={() => dialog.current?.close()}>Close</button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

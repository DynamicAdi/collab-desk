'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CalendarDays, Plus, X } from 'lucide-react';
import { ApiForm } from './Form';
import { DL_ST } from '@/lib/util';

type CollabOption = { id: string; name: string; brandName: string };

export function AddDeliverableModal({ collabs }: { collabs: CollabOption[] }) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="btn p" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Plus size={17} /> Add deliverable
      </button>
      <dialog
        ref={dialog}
        className="modal"
        aria-labelledby="add-deliverable-title"
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="modal-panel">
          <div className="modal-header">
            <div>
              <span className="modal-icon"><CalendarDays size={18} /></span>
              <span className="modal-kicker">CAMPAIGN PLANNING</span>
              <h2 id="add-deliverable-title">Add a deliverable</h2>
              <p className="modal-description">Track what you owe a brand, where it will be published, and when it is due.</p>
            </div>
            <button type="button" className="icon-btn modal-close" aria-label="Close dialog" onClick={() => dialog.current?.close()}>
              <X size={18} />
            </button>
          </div>
          {collabs.length ? (
            <ApiForm url="/api/deliverables" className="g2" onDone={() => dialog.current?.close()}>
              <label className="f full">Deliverable title<input name="title" required maxLength={160} placeholder="e.g. One Instagram reel and three story frames" /></label>
              <label className="f full">Brand collaboration<select name="collabId" required defaultValue=""><option value="" disabled>Select a collaboration</option>{collabs.map(c => <option key={c.id} value={c.id}>{c.name} · {c.brandName}</option>)}</select></label>
              <label className="f">Platform<select name="platform" defaultValue="Instagram">{['Instagram', 'YouTube', 'YouTube Shorts', 'TikTok', 'LinkedIn', 'Other'].map(platform => <option key={platform}>{platform}</option>)}</select></label>
              <label className="f">Due date<input name="dueDate" type="date" /></label>
              <label className="f">Status<select name="status" defaultValue="PENDING">{Object.entries(DL_ST).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
              <label className="f">Published link <span className="opt">(optional)</span><input name="link" type="url" placeholder="https://" /></label>
              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => dialog.current?.close()}>Cancel</button>
                <button className="btn p">Save deliverable</button>
              </div>
            </ApiForm>
          ) : (
            <div className="modal-empty">
              <p>Create a collaboration before adding deliverables. Each deliverable must belong to a brand campaign.</p>
              <Link className="btn p" href="/dashboard/collabs"><Plus size={16} /> Create a collaboration <ArrowUpRight size={15} /></Link>
              <button type="button" className="btn" onClick={() => dialog.current?.close()}>Close</button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

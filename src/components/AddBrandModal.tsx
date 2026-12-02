'use client';

import { useRef, type ReactNode } from 'react';
import { Plus, X } from 'lucide-react';
import { ApiForm } from './Form';

export function AddBrandModal({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="btn p" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Plus size={17} /> Add brand
      </button>
      <dialog
        ref={dialog}
        className="modal"
        aria-labelledby="add-brand-title"
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="modal-panel">
          <div className="modal-header">
            <div>
              <span className="modal-kicker">BRAND DIRECTORY</span>
              <h2 id="add-brand-title">Add a brand</h2>
              <p className="modal-description">Save contact and billing details for future collaborations.</p>
            </div>
            <button type="button" className="icon-btn modal-close" aria-label="Close dialog" onClick={() => dialog.current?.close()}>
              <X size={18} />
            </button>
          </div>
          <ApiForm url="/api/brands" className="g2" onDone={() => dialog.current?.close()}>
            {children}
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => dialog.current?.close()}>Cancel</button>
              <button className="btn p">Add brand</button>
            </div>
          </ApiForm>
        </div>
      </dialog>
    </>
  );
}

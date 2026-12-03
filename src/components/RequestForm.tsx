'use client';
import { useState } from 'react';
import { ApiForm, CopyButton } from './Form';

export function RequestForm({ creator }: { creator: string }) {
  const [open, setOpen] = useState(false), [link, setLink] = useState('');
  if (link) return (<div className="box" style={{ textAlign: 'left', marginTop: 20 }}><h2>Request sent ✓</h2><p>{creator} will see it and reply. We’ve also emailed you this link to check the status, deliverables and payments later.</p>
    <input readOnly value={link} style={{ marginTop: 12 }} onFocus={e => e.currentTarget.select()} />
    <div className="acts" style={{ marginTop: 10 }}><CopyButton text={link} /><a className="btn p" href={link}>Open tracking page</a></div></div>);
  if (!open) return <button className="btn p" onClick={() => setOpen(true)}>Start a collab</button>;
  return (
    <ApiForm url="/api/public/requests" className="box w-full" onDone={r => r.trackUrl && setLink(String(r.trackUrl))}>
      <div style={{ textAlign: 'left', width: '100%' }}>
        <h2>Start a collab with {creator}</h2>
        <p className="small muted" style={{ marginBottom: 16 }}>Fill this once. {creator.split(' ')[0]} will see it and reply.</p>
        <input name="website" tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: -9999 }} aria-hidden />
        <h3 style={{ marginBottom: 10 }}>About your brand</h3>
        <div className="g2">
          <label className="f full">Brand name<input name="b_name" required /></label>
          <label className="f">Your name<input name="b_contact" required /></label>
          <label className="f">Phone<input name="b_phone" type="tel" required /></label>
          <label className="f">Email<input name="b_email" type="email" required /></label>
          <label className="f">GSTIN <span className="opt">(optional)</span><input name="b_gstin" /></label>
          <label className="f full">About the brand <span className="opt">(optional)</span><textarea name="b_details" placeholder="What you sell, where you are" /></label>
        </div>
        <h3 style={{ margin: '20px 0 10px' }}>About the collab</h3>
        <div className="g2">
          <label className="f full">Collab name<input name="c_name" required placeholder="e.g. New product launch" /></label>
          <label className="f">Preferred date<input name="c_date" type="date" /></label>
          <label className="f">Budget (₹) <span className="opt">(optional)</span><input name="c_budget" inputMode="decimal" /></label>
          <label className="f full">What you need<input name="c_deliverables" placeholder="e.g. 1 reel + 3 stories" /></label>
          <label className="f full">Brief &amp; key messages<textarea name="c_brief" placeholder="What should the content say? Any do’s and don’ts?" /></label>
        </div>
        <div className="acts" style={{ marginTop: 16 }}><button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button><button className="btn p">Send request</button></div>
      </div>
    </ApiForm>
  );
}

'use client';
import { useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';

export type ApiRes = { ok?: boolean; message?: string; error?: string; redirect?: string; [k: string]: unknown };

/** Calls a Next.js API route. Sends multipart when a file is attached, JSON otherwise. */
export async function callApi(url: string, method: string, data?: FormData | Record<string, unknown>): Promise<ApiRes> {
  let body: BodyInit | undefined, headers: HeadersInit | undefined;
  if (data instanceof FormData) {
    const hasFile = [...data.values()].some(v => typeof v !== 'string' && v.size > 0);
    if (hasFile) body = data;
    else {
      const o: Record<string, unknown> = {};
      for (const [k, v] of data.entries()) { if (typeof v !== 'string') continue; o[k] = k in o ? ([] as unknown[]).concat(o[k], v) : v; }
      body = JSON.stringify(o); headers = { 'Content-Type': 'application/json' };
    }
  } else if (data) { body = JSON.stringify(data); headers = { 'Content-Type': 'application/json' }; }
  let r: Response;
  try {
    r = await fetch(url, { method, body, headers });
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Network request failed' };
  }
  const j = (await r.json().catch(() => ({}))) as ApiRes;
  if (!r.ok) return { error: j.error || `Request failed (${r.status})` };
  return { ok: true, ...j };
}

/** <form> that posts to an API route, shows the result, refreshes server data. */
export function ApiForm({ url, method = 'POST', children, className, confirm, reset = true, quiet, onDone, extra }: {
  url: string; method?: string; children: ReactNode; className?: string; confirm?: string; reset?: boolean; quiet?: boolean;
  onDone?: (r: ApiRes) => void; extra?: Record<string, unknown>;
}) {
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState<ApiRes | null>(null);
  return (
    <form ref={ref} className={className} aria-busy={busy} onSubmit={async e => {
      e.preventDefault();
      if (confirm && !window.confirm(confirm)) return;
      const fd = new FormData(e.currentTarget);
      for (const [k, v] of Object.entries(extra || {})) fd.set(k, String(v));
      // unchecked checkboxes still need to be sent
      e.currentTarget.querySelectorAll<HTMLInputElement>('input[type=checkbox][name]').forEach(c => { if (!c.checked) fd.set(c.name, 'off'); });
      setBusy(true); setMsg(null);
      const r = await callApi(url, method, fd);
      setBusy(false); setMsg(r);
      if (r.ok) {
        if (reset) ref.current?.reset();
        onDone?.(r);
        if (r.redirect) router.push(r.redirect); else router.refresh();
      }
    }}>
      <fieldset disabled={busy} style={{ border: 0, padding: 0, margin: 0, display: 'contents' }}>{children}</fieldset>
      {!quiet && msg?.error && <p className="msg err" role="alert">{msg.error}</p>}
      {!quiet && msg?.ok && msg.message && <p className="msg ok" role="status">{msg.message}</p>}
      {quiet && msg?.error && <span className="msg err" role="alert" style={{ marginLeft: 8 }}>{msg.error}</span>}
    </form>
  );
}

/** One-click action button (optionally with a confirm prompt) */
export function ApiButton({ url, method = 'POST', body, confirm, children, className = 'btn s', done, ariaLabel }: { url: string; method?: string; body?: Record<string, unknown>; confirm?: string; children: ReactNode; className?: string; done?: string; ariaLabel?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [ok, setOk] = useState('');
  return (<span className="api-button-wrap">
    <button type="button" className={className} disabled={busy} onClick={async () => {
      if (confirm && !window.confirm(confirm)) return;
      setBusy(true); setErr(''); setOk('');
      const r = await callApi(url, method, body); setBusy(false);
      if (r.error) setErr(r.error); else { setOk(r.message || done || ''); if (r.redirect) router.push(r.redirect); else router.refresh(); }
    }} aria-label={ariaLabel}>{busy ? '…' : children}</button>
    {err && <span className="small" style={{ color: 'var(--bad)' }}>{err}</span>}
    {ok && <span className="small" style={{ color: 'var(--ok)' }}>{ok}</span>}
  </span>);
}

export function Submit({ children, className = 'btn p' }: { children: ReactNode; className?: string }) {
  return <button className={className}>{children}</button>;
}

/** <select> that PATCHes as soon as it changes */
export function AutoSelect({ url, name, value, options, label }: { url: string; name: string; value: string; options: [string, string][]; label: string }) {
  const router = useRouter(); const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  return (<span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
    <select defaultValue={value} aria-label={label} className="mini" disabled={busy} onChange={async e => {
      setBusy(true); setErr(''); const r = await callApi(url, 'PATCH', { [name]: e.currentTarget.value }); setBusy(false);
      if (r.error) setErr(r.error); else router.refresh();
    }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    {err && <span className="small" style={{ color: 'var(--bad)' }}>{err}</span>}
  </span>);
}

export function FilePick({ name, accept, multiple, label, required }: { name: string; accept: string; multiple?: boolean; label: string; required?: boolean }) {
  const prev = useRef<HTMLDivElement>(null);
  return (
    <label className="f full">{label}
      <input type="file" name={name} accept={accept} multiple={multiple} required={required} onChange={e => {
        const box = prev.current; if (!box) return; box.innerHTML = '';
        Array.from(e.currentTarget.files || []).slice(0, 10).forEach(file => {
          const el = document.createElement(file.type.startsWith('video') ? 'video' : 'img');
          el.src = URL.createObjectURL(file); el.className = 'prev'; if (el instanceof HTMLVideoElement) { el.muted = true; el.controls = true; }
          box.appendChild(el);
        });
      }} />
      <div ref={prev} className="prevs" />
    </label>
  );
}

export function CopyButton({ text, label = 'Copy link' }: { text: string; label?: string }) {
  return <button type="button" className="btn" onClick={async e => {
    const b = e.currentTarget; try { await navigator.clipboard.writeText(text); b.textContent = 'Copied ✓'; } catch { window.prompt('Copy this', text); }
    setTimeout(() => { b.textContent = label; }, 1800);
  }}>{label}</button>;
}

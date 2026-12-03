'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, CalendarDays, Clock3, ExternalLink, Grip, MessageSquareText, Pencil, Plus, X } from 'lucide-react';
import { callApi } from './Form';
import { DL_ST, fmtDate, PLATFORMS, safeUrl } from '@/lib/util';

type Status = 'PENDING' | 'IN_PROGRESS' | 'SENT' | 'LIVE';
type Update = { id: string; type: 'NOTE' | 'FOLLOW_UP'; text: string; followUpAt: string | null; createdAt: string };
export type DeliverableRecord = {
  id: string;
  title: string;
  collabId: string;
  collabName: string;
  brandName: string;
  platform: string;
  dueDate: string | null;
  status: Status;
  link: string;
  createdAt: string;
  notes: Update[];
};
type CollabOption = { id: string; name: string; brandName: string };
type EditDraft = Pick<DeliverableRecord, 'title' | 'collabId' | 'platform' | 'dueDate' | 'status' | 'link'>;
const LANES = Object.entries(DL_ST) as [Status, string][];

export function DeliverablesBoard({ initial, collabs, today }: { initial: DeliverableRecord[]; collabs: CollabOption[]; today: string }) {
  const router = useRouter();
  const laneRefs = useRef<Partial<Record<Status, HTMLElement | null>>>({});
  const [items, setItems] = useState(initial);
  const [selectedId, setSelectedId] = useState('');
  const [draft, setDraft] = useState<EditDraft | null>(null);
  const [editing, setEditing] = useState(false);
  const [draggingId, setDraggingId] = useState('');
  const [dragOverStatus, setDragOverStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const selected = items.find(item => item.id === selectedId);

  useEffect(() => setItems(initial), [initial]);
  useEffect(() => {
    if (!selected) return;
    setDraft({ title: selected.title, collabId: selected.collabId, platform: selected.platform, dueDate: selected.dueDate || '', status: selected.status, link: selected.link });
  }, [selectedId, selected]);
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

  const move = async (id: string, status: Status) => {
    const old = items.find(item => item.id === id);
    if (!old || old.status === status) return;
    setError('');
    setItems(current => current.map(item => item.id === id ? { ...item, status } : item));
    const result = await callApi(`/api/deliverables/${id}`, 'PATCH', { status });
    if (result.error) {
      setItems(current => current.map(item => item.id === id ? { ...item, status: old.status } : item));
      setError(result.error);
      return;
    }
    router.refresh();
  };

  const saveEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || !draft) return;
    setBusy(true);
    setError('');
    const result = await callApi(`/api/deliverables/${selected.id}`, 'PATCH', draft);
    setBusy(false);
    if (result.error) { setError(result.error); return; }
    const collab = collabs.find(item => item.id === draft.collabId);
    setItems(current => current.map(item => item.id === selected.id ? {
      ...item,
      ...draft,
      dueDate: draft.dueDate || null,
      collabName: collab?.name || item.collabName,
      brandName: collab?.brandName || item.brandName,
    } : item));
    setEditing(false);
    router.refresh();
  };

  const saveUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    setBusy(true);
    setError('');
    const form = event.currentTarget;
    const result = await callApi(`/api/deliverables/${selected.id}/notes`, 'POST', new FormData(form));
    setBusy(false);
    if (result.error) { setError(result.error); return; }
    form.reset();
    router.refresh();
  };

  const open = (id: string) => {
    setError('');
    setEditing(false);
    setSelectedId(id);
  };

  return (
    <>
      {error && <p className="msg err" role="alert">{error}</p>}
      <div className="chips kanban-jump" role="navigation" aria-label="Jump to status column">
        {LANES.map(([status, label]) => {
          const count = items.filter(item => item.status === status).length;
          return (
            <button
              key={status}
              type="button"
              className="chip"
              onClick={() => laneRefs.current[status]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })}
            >
              <span className={`lane-dot lane-${status.toLowerCase()}`} />
              <span>{label}</span>
              <span className="muted">{count}</span>
            </button>
          );
        })}
      </div>
      <div className="kanban-board" aria-label="Deliverables board">
        {LANES.map(([status, label]) => {
          const laneItems = items.filter(item => item.status === status).sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
          return (
            <section
              ref={el => { laneRefs.current[status] = el; }}
              className={`kanban-lane ${draggingId ? 'drag-active' : ''} ${dragOverStatus === status ? 'drop-target' : ''}`}
              key={status}
              onDragOver={event => { event.preventDefault(); setDragOverStatus(status); }}
              onDrop={event => {
                event.preventDefault();
                const id = event.dataTransfer.getData('text/plain') || draggingId;
                setDraggingId('');
                setDragOverStatus(null);
                if (id) void move(id, status);
              }}
              aria-label={`${label}, ${laneItems.length} deliverables`}
            >
              <header className="kanban-lane-header">
                <span className={`lane-dot lane-${status.toLowerCase()}`} />
                <h2>{label}</h2><span className="lane-count">{laneItems.length}</span>
              </header>
              <div className="kanban-cards">
                {laneItems.map(item => {
                  const late = status !== 'LIVE' && item.dueDate && item.dueDate < today;
                  return (
                    <article
                      className="deliverable-card"
                      key={item.id}
                      draggable
                      tabIndex={0}
                      role="button"
                      aria-label={`${item.title}, ${label}. Open details`}
                      onClick={() => open(item.id)}
                      onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
                        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(item.id); }
                      }}
                      onDragStart={event => {
                        event.dataTransfer.setData('text/plain', item.id);
                        event.dataTransfer.effectAllowed = 'move';
                        setDraggingId(item.id);
                      }}
                      onDragEnd={() => { setDraggingId(''); setDragOverStatus(null); }}
                    >
                      <div className="deliverable-card-top">
                        <span className="deliverable-platform">{item.platform}</span>
                        <Grip size={15} aria-hidden="true" />
                      </div>
                      <h3>{item.title}</h3>
                      <p className="deliverable-brand">{item.brandName} <span>·</span> {item.collabName}</p>
                      <div className="deliverable-card-bottom">
                        {item.dueDate ? <span className={late ? 'deliverable-late' : ''}><CalendarDays size={14} />{late ? 'Overdue · ' : ''}{fmtDate(item.dueDate)}</span> : <span><CalendarDays size={14} />No due date</span>}
                        {item.notes.length > 0 && <span><MessageSquareText size={14} />{item.notes.length}</span>}
                      </div>
                    </article>
                  );
                })}
                {!laneItems.length && <div className="kanban-empty">{draggingId ? 'Drop here' : 'No deliverables'}</div>}
              </div>
            </section>
          );
        })}
      </div>

      {selected && draft && (
        <div className="drawer-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedId(''); }}>
          <aside className="detail-drawer" role="dialog" aria-modal="true" aria-labelledby="deliverable-detail-title">
            <header className="drawer-header">
              <div><span className="drawer-kicker">DELIVERABLE DETAILS</span><h2 id="deliverable-detail-title">{selected.title}</h2><p>{selected.brandName} · {selected.collabName}</p></div>
              <button type="button" className="icon-btn" aria-label="Close details" onClick={() => setSelectedId('')}><X size={19} /></button>
            </header>
            <div className="drawer-scroll">
              {!editing ? (
                <>
                  <section className="drawer-section">
                    <div className="drawer-section-heading"><h3>Overview</h3><button type="button" className="btn s" onClick={() => setEditing(true)}><Pencil size={14} /> Edit</button></div>
                    <dl className="detail-kv">
                      <dt>Status</dt><dd><span className={`tag t-${selected.status.toLowerCase()}`}>{DL_ST[selected.status]}</span></dd>
                      <dt>Campaign</dt><dd>{selected.collabName}<small>{selected.brandName}</small></dd>
                      <dt>Platform</dt><dd>{selected.platform}</dd>
                      <dt>Due date</dt><dd>{selected.dueDate ? fmtDate(selected.dueDate) : 'Not set'}</dd>
                      <dt>Published link</dt><dd>{selected.link ? <a href={safeUrl(selected.link)} target="_blank" rel="noopener noreferrer">Open link <ExternalLink size={13} /></a> : 'Not added'}</dd>
                    </dl>
                    <label className="f drawer-status-field">Move to<select value={selected.status} onChange={event => void move(selected.id, event.target.value as Status)}>{LANES.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select></label>
                  </section>
                  <section className="drawer-section">
                    <div className="drawer-section-heading"><h3>Notes &amp; follow-ups</h3><span className="lane-count">{selected.notes.length}</span></div>
                    <form className="stackg note-form" onSubmit={saveUpdate}>
                      <label className="f">Entry type<select name="type" defaultValue="NOTE"><option value="NOTE">Note</option><option value="FOLLOW_UP">Follow-up</option></select></label>
                      <label className="f">Message<textarea name="text" maxLength={3000} required placeholder="Add context, a client update or the next action…" /></label>
                      <label className="f">Follow-up date <span className="opt">(optional)</span><input name="followUpAt" type="date" /></label>
                      <button className="btn p" disabled={busy}><Plus size={15} /> Add entry</button>
                    </form>
                    {selected.notes.length ? (
                      <ol className="note-timeline">
                        {selected.notes.map(note => (
                          <li key={note.id}>
                            <span className={`note-type ${note.type === 'FOLLOW_UP' ? 'follow-up' : ''}`}>{note.type === 'FOLLOW_UP' ? <Clock3 size={13} /> : <MessageSquareText size={13} />}{note.type === 'FOLLOW_UP' ? 'Follow-up' : 'Note'}</span>
                            <p>{note.text}</p>
                            <small>{fmtDate(note.createdAt)}{note.followUpAt ? ` · Follow up ${fmtDate(note.followUpAt)}` : ''}</small>
                          </li>
                        ))}
                      </ol>
                    ) : <p className="drawer-hint">Keep decisions, client responses and next steps together here.</p>}
                  </section>
                </>
              ) : (
                <form className="stackg drawer-edit-form" onSubmit={saveEdit}>
                  <label className="f">Deliverable title<input required maxLength={160} value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} /></label>
                  <label className="f">Collaboration<select value={draft.collabId} onChange={event => setDraft({ ...draft, collabId: event.target.value })}>{collabs.map(item => <option key={item.id} value={item.id}>{item.name} · {item.brandName}</option>)}</select></label>
                  <label className="f">Platform<select value={draft.platform} onChange={event => setDraft({ ...draft, platform: event.target.value })}>{[...new Set([...PLATFORMS, draft.platform])].map(platform => <option key={platform}>{platform}</option>)}</select></label>
                  <label className="f">Due date<input type="date" value={draft.dueDate || ''} onChange={event => setDraft({ ...draft, dueDate: event.target.value })} /></label>
                  <label className="f">Status<select value={draft.status} onChange={event => setDraft({ ...draft, status: event.target.value as Status })}>{LANES.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select></label>
                  <label className="f">Published link<input type="url" value={draft.link} placeholder="https://" onChange={event => setDraft({ ...draft, link: event.target.value })} /></label>
                  {error && <p className="msg err" role="alert">{error}</p>}
                  <div className="drawer-actions"><button type="button" className="btn" onClick={() => { setEditing(false); setError(''); }}>Cancel</button><button className="btn p" disabled={busy}>Save changes</button></div>
                </form>
              )}
            </div>
            {error && !editing && <p className="msg err drawer-error" role="alert">{error}</p>}
          </aside>
        </div>
      )}
    </>
  );
}

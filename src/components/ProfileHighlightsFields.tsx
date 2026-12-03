'use client';

import { useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

type Highlight = { title: string; url: string; platform: string; views: number; likes: number; comments: number; shares: number };
type Row = Highlight & { key: number };
const emptyHighlight = (): Highlight => ({ title: '', url: '', platform: 'Instagram', views: 0, likes: 0, comments: 0, shares: 0 });

export function ProfileHighlightsFields({ initial, platforms }: { initial: Highlight[]; platforms: string[] }) {
  const nextKey = useRef(initial.length);
  const [rows, setRows] = useState<Row[]>(() => initial.length
    ? initial.map((item, key) => ({ ...item, key }))
    : [{ ...emptyHighlight(), key: 0 }]);

  const update = (key: number, field: keyof Highlight, value: string) => {
    setRows(current => current.map(row => row.key !== key ? row : {
      ...row,
      [field]: ['views', 'likes', 'comments', 'shares'].includes(field) ? Number(value) || 0 : value,
    }));
  };

  return (
    <div className="highlight-editor">
      {rows.map((row, index) => (
        <section className="highlight-card" key={row.key}>
          <div className="highlight-card-heading">
            <span>Video {index + 1}</span>
            {rows.length > 1 && <button type="button" className="icon-btn" aria-label={`Remove video ${index + 1}`} onClick={() => setRows(current => current.filter(item => item.key !== row.key))}><Trash2 size={16} /></button>}
          </div>
          <div className="g2">
            <label className="f full">Video title<input name={`h_title_${index}`} value={row.title} onChange={event => update(row.key, 'title', event.target.value)} placeholder="e.g. Phone camera test on the beach" /></label>
            <label className="f">Video or post link<input name={`h_url_${index}`} type="url" value={row.url} onChange={event => update(row.key, 'url', event.target.value)} placeholder="https://" /></label>
            <label className="f">Platform<select name={`h_platform_${index}`} value={row.platform} onChange={event => update(row.key, 'platform', event.target.value)}>{platforms.map(platform => <option key={platform}>{platform}</option>)}</select></label>
            <div className="metrics-grid full">
              {(['views', 'likes', 'comments', 'shares'] as const).map(metric => (
                <label className="f" key={metric}>{metric[0].toUpperCase() + metric.slice(1)}<input name={`h_${metric}_${index}`} type="number" min="0" inputMode="numeric" value={row[metric] || ''} onChange={event => update(row.key, metric, event.target.value)} /></label>
              ))}
            </div>
          </div>
        </section>
      ))}
      <button type="button" className="btn add-video" disabled={rows.length >= 8} onClick={() => setRows(current => [...current, { ...emptyHighlight(), key: nextKey.current++ }])}>
        <Plus size={16} /> Add video link <span className="muted">{rows.length}/8</span>
      </button>
    </div>
  );
}

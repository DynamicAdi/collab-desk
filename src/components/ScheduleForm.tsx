'use client';
import { useState } from 'react';
import { ApiForm, FilePick } from './Form';

export function ScheduleForm({ minLocal }: { minLocal: string }) {
  const [type, setType] = useState('IMAGE'), [when, setWhen] = useState('later'), [cap, setCap] = useState('');
  const tags = (cap.match(/#/g) || []).length;
  return (
    <ApiForm url="/api/ig/posts" className="g2" onDone={() => setCap('')}>
      <div className="full chips" role="radiogroup" aria-label="Post type" style={{ margin: 0 }}>
        {[['IMAGE', 'Photo'], ['REELS', 'Reel'], ['CAROUSEL', 'Carousel (2–10 photos)']].map(([v, l]) => (
          <label key={v} className={`chip ${type === v ? 'on' : ''}`} style={{ cursor: 'pointer' }}><input type="radio" name="type" value={v} checked={type === v} onChange={() => setType(v)} hidden />{l}</label>))}
      </div>
      <FilePick key={type} name="media" required multiple={type === 'CAROUSEL'} accept={type === 'REELS' ? 'video/mp4,video/quicktime' : 'image/jpeg,image/png,image/webp'}
        label={type === 'REELS' ? 'Video (MP4/MOV, 9:16, 3–90 sec)' : type === 'CAROUSEL' ? 'Photos (pick 2 to 10)' : 'Photo (JPG/PNG — 4:5 or 1:1 looks best)'} />
      <label className="f full">Caption<textarea name="caption" maxLength={2200} value={cap} onChange={e => setCap(e.target.value)} placeholder="Write your caption, #hashtags and @mentions" />
        <span className="small" style={{ color: tags > 30 ? 'var(--bad)' : undefined }}>{cap.length}/2200 · {tags}/30 hashtags</span></label>
      <div className="full chips" style={{ margin: 0 }}>
        <label className={`chip ${when === 'later' ? 'on' : ''}`} style={{ cursor: 'pointer' }}><input type="radio" name="when" value="later" checked={when === 'later'} onChange={() => setWhen('later')} hidden />Schedule</label>
        <label className={`chip ${when === 'now' ? 'on' : ''}`} style={{ cursor: 'pointer' }}><input type="radio" name="when" value="now" checked={when === 'now'} onChange={() => setWhen('now')} hidden />Post now</label>
      </div>
      {when === 'later' && <label className="f">Date &amp; time<input type="datetime-local" name="at" min={minLocal} required /></label>}
      <div className="full"><button className="btn p">{when === 'now' ? 'Post now' : 'Schedule'}</button></div>
    </ApiForm>
  );
}

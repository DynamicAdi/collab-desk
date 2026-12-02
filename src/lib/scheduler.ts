import 'server-only';
import { prisma, logActivity, getSetting, setSetting } from './prisma';
import { mediaUrl } from './uploads';
import { getAccount, createImage, createReel, createCarousel, containerStatus, publishContainer, permalinkOf, refreshTokenIfNeeded } from './ig';
import { notify, quietly } from './notify';
import { todayIn } from './util';
import { env } from './env';
import type { IgPost } from '@/generated/prisma/client';

const MAX_ATTEMPTS = 3;

/** SCHEDULED → (create container) → PROCESSING → (FINISHED) → PUBLISHED */
async function start(p: IgPost) {
  // claim atomically so two workers can never post the same thing
  const claimed = await prisma.igPost.updateMany({ where: { id: p.id, status: 'SCHEDULED' }, data: { status: 'PROCESSING', attempts: { increment: 1 }, error: null } });
  if (!claimed.count) return;
  let container: string;
  if (p.type === 'REELS') container = (await createReel(mediaUrl(p.media[0]), p.caption)).id;
  else if (p.type === 'CAROUSEL') {
    const kids: string[] = [];
    for (const f of p.media) kids.push((await createImage(mediaUrl(f), '', true)).id);
    container = (await createCarousel(kids, p.caption)).id;
  } else container = (await createImage(mediaUrl(p.media[0]), p.caption)).id;
  await prisma.igPost.update({ where: { id: p.id }, data: { containerId: container } });
  await check({ ...p, containerId: container, attempts: p.attempts + 1 });
}

async function check(p: IgPost) {
  const st = await containerStatus(p.containerId!);
  if (st.status_code === 'FINISHED') {
    const media = await publishContainer(p.containerId!);
    let link = ''; try { link = await permalinkOf(media.id); } catch {}
    await prisma.igPost.update({ where: { id: p.id }, data: { status: 'PUBLISHED', igMediaId: media.id, permalink: link, publishedAt: new Date(), error: null } });
    await logActivity(`Posted to Instagram: ${(p.caption || p.type).slice(0, 60)}`, 'instagram');
    quietly(notify.postPublished(p.caption, link));
  } else if (st.status_code === 'ERROR' || st.status_code === 'EXPIRED') {
    throw new Error(`Instagram could not process the media (${st.status || st.status_code}). Reels need MP4/MOV H.264, 3–90s, 9:16.`);
  } else if (Date.now() - p.scheduledAt.getTime() > 45 * 6e4) {
    throw new Error('Instagram took too long to process the video');
  }
}

async function fail(p: IgPost, e: any) {
  const msg = String(e?.message || e).slice(0, 400);
  const fresh = await prisma.igPost.findUnique({ where: { id: p.id } }); if (!fresh) return;
  if (fresh.attempts >= MAX_ATTEMPTS || /permission|not connected|invalid|session|token/i.test(msg)) {
    await prisma.igPost.update({ where: { id: p.id }, data: { status: 'FAILED', error: msg } });
    await logActivity(`Instagram post failed: ${msg}`, 'instagram');
    quietly(notify.postFailed(p.caption, msg));
    if (/token|session|not connected/i.test(msg)) quietly(notify.instagramAttention('Your Instagram login expired or was removed.'));
  } else {
    await prisma.igPost.update({ where: { id: p.id }, data: { status: 'SCHEDULED', containerId: null, error: `Retrying: ${msg}`, scheduledAt: new Date(Date.now() + fresh.attempts * 3 * 6e4) } });
  }
}

/** Once a day (first tick after 10:00 local): email the team about payments pending > 15 days */
async function dailyJobs() {
  const today = todayIn(env.tz), hour = +new Intl.DateTimeFormat('en-GB', { timeZone: env.tz, hour: '2-digit', hourCycle: 'h23' }).format(new Date());
  const jobs = await getSetting<{ digest: string }>('jobs', { digest: '' });
  if (hour >= 10 && jobs.digest !== today) { await setSetting('jobs', { ...jobs, digest: today }); quietly(notify.overdueDigest()); }
}

let busy = false;
export async function tick() {
  if (busy) return { skipped: true };
  busy = true;
  try {
    await dailyJobs().catch(e => console.error('[jobs]', e));
    if (!(await getAccount()).token) return { connected: false };
    await refreshTokenIfNeeded().catch(e => console.error('[ig token]', e.message));
    const due = await prisma.igPost.findMany({ where: { status: 'SCHEDULED', scheduledAt: { lte: new Date() } }, orderBy: { scheduledAt: 'asc' }, take: 5 });
    for (const p of due) { try { await start(p); } catch (e) { await fail(p, e); } }
    const processing = await prisma.igPost.findMany({ where: { status: 'PROCESSING', containerId: { not: null } } });
    for (const p of processing) { try { await check(p); } catch (e) { await fail(p, e); } }
    // crashed mid-way without a container → try again
    await prisma.igPost.updateMany({ where: { status: 'PROCESSING', containerId: null, scheduledAt: { lt: new Date(Date.now() - 10 * 6e4) } }, data: { status: 'SCHEDULED' } });
    return { started: due.length, processing: processing.length };
  } finally { busy = false; }
}

const g = globalThis as unknown as { __worker?: NodeJS.Timeout };
export function startWorker() {
  if (g.__worker) return;
  g.__worker = setInterval(() => { tick().catch(e => console.error('[scheduler]', e)); }, 30_000);
  g.__worker.unref?.();
  console.log('[scheduler] worker running every 30s (Instagram posts + daily payment digest)');
}

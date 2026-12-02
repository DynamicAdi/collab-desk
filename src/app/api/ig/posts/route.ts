import { prisma } from '@/lib/prisma';
import { handler, body, ApiError } from '@/lib/api';
import { isConnected } from '@/lib/ig';
import { saveUpload } from '@/lib/uploads';
import { tick } from '@/lib/scheduler';
import { env } from '@/lib/env';
import { str, localToUtc } from '@/lib/util';

// Auto-schedule: multipart { type, caption, media[], when: now|later, at }
export const POST = handler(async req => {
  if (!(await isConnected())) throw new ApiError(400, 'Connect Instagram first');
  const b = await body(req);
  const type = (['IMAGE', 'REELS', 'CAROUSEL'].includes(str(b.get('type'))) ? str(b.get('type')) : 'IMAGE') as 'IMAGE' | 'REELS' | 'CAROUSEL';
  const caption = str(b.get('caption'), 2200);
  if ((caption.match(/#/g) || []).length > 30) throw new ApiError(400, 'Instagram allows max 30 hashtags');
  const files = (b.all('media') as File[]).filter(x => x && typeof x !== 'string' && x.size);
  if (!files.length) throw new ApiError(400, 'Add a photo or video');
  if (type === 'CAROUSEL' && (files.length < 2 || files.length > 10)) throw new ApiError(400, 'A carousel needs 2 to 10 photos');
  if (type !== 'CAROUSEL' && files.length > 1) throw new ApiError(400, 'Pick one file (or choose Carousel)');
  if (type === 'REELS' && !/^video\//.test(files[0].type)) throw new ApiError(400, 'Reels need an MP4 or MOV video');
  if (type !== 'REELS' && files.some(x => !/^image\//.test(x.type))) throw new ApiError(400, 'Posts need photos (use Reel for videos)');
  const now = b.get('when') === 'now';
  const when = now ? new Date().toISOString() : localToUtc(str(b.get('at')), env.tz);
  if (!when) throw new ApiError(400, 'Pick a date and time');
  if (Date.parse(when) < Date.now() - 5 * 6e4) throw new ApiError(400, 'That time has already passed');
  const media: string[] = [];
  for (const f of files) media.push((await saveUpload(f, 'posts', { allowVideo: type === 'REELS' }))!.file);
  await prisma.igPost.create({ data: { type, caption, media, scheduledAt: new Date(when) } });
  if (now) { tick().catch(() => {}); return { message: 'Posting now — refresh in a minute' }; }
  return { message: 'Scheduled' };
});

import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { env } from './env';

const IMG = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
const VID = ['video/mp4', 'video/quicktime'];

export type Saved = { file: string; kind: 'image' | 'video'; width?: number; height?: number };

/** Saves an upload under UPLOAD_DIR/<folder>/ and returns the relative file name.
 *  Images are converted to JPEG (Instagram publishing only accepts JPEG). */
export async function saveUpload(f: File | null, folder: 'posts' | 'proofs' | 'profile', opts: { allowVideo?: boolean; maxPx?: number } = {}): Promise<Saved | null> {
  if (!f || typeof f === 'string' || !f.size) return null;
  const isImg = IMG.includes(f.type), isVid = VID.includes(f.type);
  if (!isImg && !(opts.allowVideo && isVid)) throw new Error(opts.allowVideo ? 'Use a JPG/PNG image or an MP4/MOV video' : 'Use a JPG or PNG image');
  if (isImg && f.size > 15 * 1024 * 1024) throw new Error('Image is too big (max 15 MB)');
  if (isVid && f.size > 100 * 1024 * 1024) throw new Error('Video is too big (max 100 MB)');
  const dir = path.join(env.uploadDir, folder);
  await fs.mkdir(dir, { recursive: true });
  const name = crypto.randomBytes(12).toString('base64url');
  const buf = Buffer.from(await f.arrayBuffer());
  if (isImg) {
    const out = await sharp(buf).rotate().resize({ width: opts.maxPx || 1440, height: opts.maxPx || 1800, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 86, mozjpeg: true }).toBuffer({ resolveWithObject: true });
    await fs.writeFile(path.join(dir, name + '.jpg'), out.data);
    return { file: `${folder}/${name}.jpg`, kind: 'image', width: out.info.width, height: out.info.height };
  }
  const ext = f.type === 'video/quicktime' ? '.mov' : '.mp4';
  await fs.writeFile(path.join(dir, name + ext), buf);
  return { file: `${folder}/${name}${ext}`, kind: 'video' };
}

export async function deleteUpload(rel?: string | null) {
  if (!rel) return;
  const p = resolveUpload(rel); if (p) await fs.rm(p, { force: true });
}
/** Resolve a relative upload path safely (no ../ escapes) */
export function resolveUpload(rel: string) {
  const p = path.resolve(env.uploadDir, rel);
  return p.startsWith(env.uploadDir + path.sep) ? p : null;
}
export const mediaUrl = (rel: string) => `${env.appUrl}/media/${rel}`;
export const mediaPath = (rel?: string | null) => (rel ? `/media/${rel}` : '');

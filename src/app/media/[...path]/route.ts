import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { resolveUpload } from '@/lib/uploads';

const TYPES: Record<string, string> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.mov': 'video/quicktime' };

// Serves uploads. Instagram downloads scheduled media from here, so it must stay public.
// File names are random (96-bit), so screenshots can't be guessed.
export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const rel = (await ctx.params).path.join('/');
  const p = resolveUpload(rel);
  const type = TYPES[path.extname(rel).toLowerCase()];
  if (!p || !type) return new NextResponse('Not found', { status: 404 });
  try {
    const buf = await fs.readFile(p);
    return new NextResponse(new Uint8Array(buf), { headers: { 'Content-Type': type, 'Content-Length': String(buf.length), 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
  } catch { return new NextResponse('Not found', { status: 404 }); }
}

import { NextResponse, type NextRequest } from 'next/server';
import { env } from '@/lib/env';
import { tick } from '@/lib/scheduler';

// Optional external trigger (every minute) when not running the built-in worker
export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get('key') || req.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!env.cronSecret || key !== env.cronSecret) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  return NextResponse.json(await tick());
}

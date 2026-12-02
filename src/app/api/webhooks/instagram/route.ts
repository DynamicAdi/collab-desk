import { after, NextResponse, type NextRequest } from 'next/server';
import { env } from '@/lib/env';
import { validSignature } from '@/lib/ig';
import { handleWebhook } from '@/lib/automation';

// Meta verifies the callback URL once
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  if (sp.get('hub.mode') === 'subscribe' && env.ig.verifyToken && sp.get('hub.verify_token') === env.ig.verifyToken)
    return new NextResponse(sp.get('hub.challenge') || '', { status: 200, headers: { 'Content-Type': 'text/plain' } });
  return new NextResponse('Forbidden', { status: 403 });
}
// Comments + DMs arrive here (signed with the app secret). Reply 200 fast, work after.
export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get('x-hub-signature-256'))) return new NextResponse('Bad signature', { status: 401 });
  let payload: unknown; try { payload = JSON.parse(raw); } catch { return new NextResponse('Bad JSON', { status: 400 }); }
  after(() => handleWebhook(payload).catch(e => console.error('[webhook]', e)));
  return new NextResponse('EVENT_RECEIVED', { status: 200 });
}

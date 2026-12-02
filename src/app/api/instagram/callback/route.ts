import { NextResponse, type NextRequest } from 'next/server';
import { currentUser } from '@/lib/auth';
import { connectWithCode } from '@/lib/ig';
import { env } from '@/lib/env';

export async function GET(req: NextRequest) {
  const back = (q: string) => { const r = NextResponse.redirect(`${env.appUrl}/dashboard/instagram?${q}`); r.cookies.delete('ig_state'); return r; };
  const u = await currentUser();
  if (!u || u.role !== 'OWNER') return NextResponse.redirect(`${env.appUrl}/login`);
  const sp = req.nextUrl.searchParams;
  if (sp.get('error')) return back('error=' + encodeURIComponent(sp.get('error_description') || sp.get('error_reason') || 'Login was cancelled'));
  const code = sp.get('code'), state = sp.get('state');
  if (!code || !state || state !== req.cookies.get('ig_state')?.value) return back('error=' + encodeURIComponent('Login expired, please try again'));
  try { await connectWithCode(code); return back('ok=1'); }
  catch (e: any) { return back('error=' + encodeURIComponent(e.message || 'Could not connect')); }
}

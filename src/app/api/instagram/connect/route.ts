import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth';
import { authUrl } from '@/lib/ig';
import { env, igConfigured } from '@/lib/env';

// OWNER only (proxy.ts). Starts Instagram login.
export async function GET() {
  const u = await currentUser();
  if (!u || u.role !== 'OWNER') return NextResponse.redirect(`${env.appUrl}/dashboard`);
  if (!igConfigured()) return NextResponse.redirect(`${env.appUrl}/dashboard/instagram?error=${encodeURIComponent('IG_APP_ID / IG_APP_SECRET missing in .env')}`);
  const state = crypto.randomBytes(16).toString('hex');
  const res = NextResponse.redirect(authUrl(state));
  res.cookies.set('ig_state', state, { httpOnly: true, sameSite: 'lax', secure: env.appUrl.startsWith('https'), path: '/', maxAge: 600 });
  return res;
}

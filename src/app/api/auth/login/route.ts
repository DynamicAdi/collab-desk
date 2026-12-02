import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword, setSessionCookie, limited } from '@/lib/auth';
import { clientIp } from '@/lib/api';

export async function POST(req: NextRequest) {
  if (limited('login:' + clientIp(req), 10, 15 * 6e4)) return NextResponse.json({ error: 'Too many tries. Wait 15 minutes.' }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || '').trim().toLowerCase(), password = String(b.password || '');
  const u = await prisma.user.findUnique({ where: { email } });
  if (!u || !u.active || !verifyPassword(password, u.passwordHash)) return NextResponse.json({ error: 'Wrong email or password' }, { status: 401 });
  await prisma.user.update({ where: { id: u.id }, data: { lastLoginAt: new Date() } });
  await setSessionCookie({ id: u.id, role: u.role, name: u.name });
  const next = typeof b.next === 'string' && b.next.startsWith('/dashboard') ? b.next : '/dashboard';
  return NextResponse.json({ ok: true, redirect: next });
}

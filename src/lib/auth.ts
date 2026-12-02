import 'server-only';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from './prisma';
import { env } from './env';
import { SESSION_COOKIE, encodeSession, decodeSession, type Role } from './session';

// ---------- passwords (scrypt, no native deps) ----------
export function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, 64);
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}
export function verifyPassword(pw: string, stored: string) {
  const [, s, h] = stored.split('$');
  if (!s || !h) return false;
  const hash = crypto.scryptSync(pw, Buffer.from(s, 'base64'), 64);
  const want = Buffer.from(h, 'base64');
  return hash.length === want.length && crypto.timingSafeEqual(hash, want);
}

// ---------- sessions ----------
export async function setSessionCookie(u: { id: string; role: Role; name: string }) {
  (await cookies()).set(SESSION_COOKIE, encodeSession({ uid: u.id, role: u.role, name: u.name }), {
    httpOnly: true, sameSite: 'lax', secure: env.appUrl.startsWith('https'), path: '/', maxAge: 30 * 86400,
  });
}
export async function clearSessionCookie() { (await cookies()).delete(SESSION_COOKIE); }
export async function getSession() { return decodeSession((await cookies()).get(SESSION_COOKIE)?.value); }

/** Loads the signed-in user (checks they still exist + are active). */
export async function currentUser() {
  const s = await getSession(); if (!s) return null;
  const u = await prisma.user.findUnique({ where: { id: s.uid }, select: { id: true, name: true, email: true, role: true, active: true, username: true, sameAsInstagramUsername: true } });
  return u && u.active ? u : null;
}
/** For pages: redirects to /login (or /dashboard if the role is not enough). */
export async function requireUser(role?: Role) {
  const u = await currentUser();
  if (!u) redirect('/login');
  if (role === 'OWNER' && u.role !== 'OWNER') redirect('/dashboard');
  return u;
}

// in-memory limiter (per server instance) for login + public forms
const hits = new Map<string, number[]>();
export function limited(key: string, max: number, windowMs: number) {
  const t = Date.now(), h = (hits.get(key) || []).filter(x => t - x < windowMs);
  if (h.length >= max) return true;
  h.push(t); hits.set(key, h); return false;
}

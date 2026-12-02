import crypto from 'node:crypto';

// Signed session token — shared by proxy.ts (route protection) and route handlers.
export const SESSION_COOKIE = 'cd_session';
export type Role = 'OWNER' | 'MANAGER';
export type SessionData = { uid: string; role: Role; name: string; exp: number };

const secret = () => {
  const s = process.env.SESSION_SECRET || '';
  if (s.length < 16) throw new Error('SESSION_SECRET is missing or too short (see .env.example)');
  return s;
};
const sign = (p: string) => crypto.createHmac('sha256', secret()).update(p).digest('base64url');

export function encodeSession(d: Omit<SessionData, 'exp'>, maxAgeMs = 30 * 864e5) {
  const payload = Buffer.from(JSON.stringify({ ...d, exp: Date.now() + maxAgeMs })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}
export function decodeSession(token?: string | null): SessionData | null {
  try {
    if (!token) return null;
    const [payload, sig] = token.split('.');
    if (!payload || !sig) return null;
    const a = Buffer.from(sig), b = Buffer.from(sign(payload));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const d = JSON.parse(Buffer.from(payload, 'base64url').toString()) as SessionData;
    return d.exp > Date.now() ? d : null;
  } catch { return null; }
}

// Route rules used by proxy.ts. Anything not public needs a session; OWNER_ONLY also needs role OWNER.
export const PUBLIC_API = ['/api/auth/login', '/api/auth/logout', '/api/public/', '/api/webhooks/', '/api/cron'];
export const OWNER_ONLY = ['/dashboard/settings', '/api/account/username', '/api/team', '/api/settings', '/api/instagram/connect', '/api/instagram/disconnect'];
export const startsWithAny = (path: string, list: string[]) => list.some(p => (p.endsWith('/') ? path.startsWith(p) : path === p || path.startsWith(p + '/')));

import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { currentUser } from './auth';
import type { Role } from './session';

/** Throw inside a handler to return a clean JSON error */
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

type User = NonNullable<Awaited<ReturnType<typeof currentUser>>>;
type Ctx<P> = { params: Promise<P> };

/** Wraps a route handler: auth (proxy.ts already gates, this re-checks against the DB), role, JSON errors. */
export function handler<P = {}>(fn: (req: NextRequest, ctx: { params: P; user: User }) => Promise<unknown>, opts: { role?: Role } = {}) {
  return async (req: NextRequest, ctx: Ctx<P>) => {
    try {
      const user = await currentUser();
      if (!user) throw new ApiError(401, 'Please log in');
      if (opts.role === 'OWNER' && user.role !== 'OWNER') throw new ApiError(403, 'Only the owner can do this');
      const out = await fn(req, { params: await ctx.params, user });
      return out instanceof Response ? out : NextResponse.json(out ?? { ok: true });
    } catch (e) { return toError(e); }
  };
}
/** Same, without login — for brand-facing endpoints */
export function publicHandler<P = {}>(fn: (req: NextRequest, ctx: { params: P }) => Promise<unknown>) {
  return async (req: NextRequest, ctx: Ctx<P>) => {
    try { const out = await fn(req, { params: await ctx.params }); return out instanceof Response ? out : NextResponse.json(out ?? { ok: true }); }
    catch (e) { return toError(e); }
  };
}
function toError(e: any) {
  if (e instanceof ApiError) return NextResponse.json({ error: e.message }, { status: e.status });
  if (e?.code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (e?.code === 'P2002') return NextResponse.json({ error: 'That already exists' }, { status: 409 });
  if (e?.code === 'P2003') return NextResponse.json({ error: 'It is still linked to other records' }, { status: 409 });
  console.error('[api]', e);
  return NextResponse.json({ error: e?.message && !/prisma|invocation/i.test(e.message) ? e.message : 'Something went wrong' }, { status: 500 });
}

/** Read JSON or multipart body into a FormData-like getter */
export async function body(req: NextRequest) {
  const ct = req.headers.get('content-type') || '';
  if (ct.includes('multipart/form-data') || ct.includes('application/x-www-form-urlencoded')) {
    const fd = await req.formData();
    return { get: (k: string) => fd.get(k), all: (k: string) => fd.getAll(k), has: (k: string) => fd.has(k) };
  }
  const j = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  return { get: (k: string) => (j[k] as any) ?? null, all: (k: string) => ([] as any[]).concat(j[k] ?? []), has: (k: string) => k in j };
}
export const clientIp = (req: NextRequest) => req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';

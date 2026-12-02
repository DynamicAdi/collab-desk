import 'server-only';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

// Prisma 7: the client needs a driver adapter. One shared instance (survives dev hot-reload).
const g = globalThis as unknown as { __prisma?: PrismaClient };

function create() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set (see .env.example)');
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

export const prisma = g.__prisma ?? (g.__prisma = create());

/** Decimal | number | null → number */
export const n = (v: unknown) => (v == null ? 0 : Number(v));

// ---------- key/value settings ----------
export async function getSetting<T extends object>(key: string, fallback: T): Promise<T> {
  const r = await prisma.setting.findUnique({ where: { key } });
  return r ? { ...fallback, ...(r.value as object) } : fallback;
}
export async function setSetting(key: string, value: object) {
  await prisma.setting.upsert({ where: { key }, create: { key, value: value as any }, update: { value: value as any } });
}

export async function logActivity(text: string, who: 'creator' | 'brand' | 'instagram' | 'system' = 'creator') {
  await prisma.activity.create({ data: { text: text.slice(0, 300), who } });
}

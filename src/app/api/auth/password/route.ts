import { prisma } from '@/lib/prisma';
import { handler, body, ApiError } from '@/lib/api';
import { hashPassword, verifyPassword } from '@/lib/auth';

export const POST = handler(async (req, { user }) => {
  const b = await body(req);
  const cur = String(b.get('current') || ''), next = String(b.get('password') || '');
  const u = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!verifyPassword(cur, u.passwordHash)) throw new ApiError(400, 'Current password is wrong');
  if (next.length < 8) throw new ApiError(400, 'New password needs at least 8 characters');
  await prisma.user.update({ where: { id: u.id }, data: { passwordHash: hashPassword(next) } });
  return { message: 'Password changed' };
});

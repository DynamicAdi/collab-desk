import { ApiError, body, handler } from '@/lib/api';
import { getProfile } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { normalizeUsername, usernameValidationError } from '@/lib/username';

export const GET = handler(async (req, { user }) => {
  const username = normalizeUsername(req.nextUrl.searchParams.get('username'));
  const error = usernameValidationError(username);
  if (error) return { username, available: false, message: error };

  const existing = await prisma.user.findUnique({ where: { username }, select: { id: true } });
  const available = !existing || existing.id === user.id;
  return { username, available, message: available ? 'Username is available.' : 'That username is already taken.' };
}, { role: 'OWNER' });

export const PATCH = handler(async (req, { user }) => {
  const b = await body(req);
  const sameAsInstagramUsername = ['on', 'true'].includes(String(b.get('sameAsInstagramUsername')));
  const profile = sameAsInstagramUsername ? await getProfile() : null;
  const username = normalizeUsername(sameAsInstagramUsername ? profile?.handle : b.get('username'));
  const error = usernameValidationError(username);
  if (error) throw new ApiError(400, error);

  const existing = await prisma.user.findUnique({ where: { username }, select: { id: true } });
  if (existing && existing.id !== user.id) throw new ApiError(409, 'That username is already taken.');

  await prisma.user.update({
    where: { id: user.id },
    data: { username, sameAsInstagramUsername },
  });
  return { message: 'Public username saved.', username };
}, { role: 'OWNER' });

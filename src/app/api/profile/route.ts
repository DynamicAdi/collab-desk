import { ApiError, handler, body } from '@/lib/api';
import { getProfile, saveProfile, type Social, type Highlight } from '@/lib/data';
import { saveUpload, deleteUpload } from '@/lib/uploads';
import { prisma } from '@/lib/prisma';
import { normalizeUsername, usernameValidationError } from '@/lib/username';
import { str, num } from '@/lib/util';

export const PUT = handler(async (req, { user }) => {
  const b = await body(req), p = await getProfile(), s = (k: string, m = 300) => str(b.get(k), m);
  const owner = user.role === 'OWNER' ? user : await prisma.user.findFirst({
    where: { role: 'OWNER', active: true },
    select: { id: true, username: true, sameAsInstagramUsername: true },
    orderBy: { createdAt: 'asc' },
  });
  const syncedUsername = owner?.sameAsInstagramUsername ? normalizeUsername(s('handle', 60)) : '';
  if (syncedUsername) {
    const error = usernameValidationError(syncedUsername);
    if (error) throw new ApiError(400, `Update your Instagram handle before saving: ${error}`);
    const existing = await prisma.user.findUnique({ where: { username: syncedUsername }, select: { id: true } });
    if (existing && (!owner || existing.id !== owner.id)) throw new ApiError(409, 'Your Instagram username is already used by another account. Update your public username in My account.');
  } else if (owner?.sameAsInstagramUsername) {
    throw new ApiError(400, 'Add a valid Instagram username before saving your profile.');
  }
  const photo = await saveUpload(b.get('photo') as File, 'profile', { maxPx: 600 });
  const socials: Social[] = [], highlights: Highlight[] = [];
  for (let i = 0; i < 8; i++) {
    const so = { platform: s(`s_platform_${i}`, 40), url: s(`s_url_${i}`), followers: num(b.get(`s_followers_${i}`)) };
    if (so.url || so.followers) socials.push(so);
    const h = { title: s(`h_title_${i}`, 140), url: s(`h_url_${i}`), platform: s(`h_platform_${i}`, 40), views: num(b.get(`h_views_${i}`)), likes: num(b.get(`h_likes_${i}`)), comments: num(b.get(`h_comments_${i}`)), shares: num(b.get(`h_shares_${i}`)) };
    if (h.title || h.url) highlights.push(h);
  }
  const remove = b.get('remove_photo') === 'on';
  if ((photo || remove) && p.photo) await deleteUpload(p.photo);
  await saveProfile({ name: s('name', 80) || 'Your name', handle: s('handle', 60), category: s('category', 80), city: s('city', 60), bio: s('bio', 400), whatsapp: s('whatsapp', 20).replace(/\D/g, ''), email: s('email', 120),
    accent: /^#[0-9a-f]{6}$/i.test(s('accent')) ? s('accent') : '#111111', socials, highlights, photo: remove ? '' : photo?.file || p.photo });
  if (syncedUsername && owner) await prisma.user.update({ where: { id: owner.id }, data: { username: syncedUsername } });
  return { message: syncedUsername ? 'Profile saved and public username synced.' : 'Profile saved' };
});

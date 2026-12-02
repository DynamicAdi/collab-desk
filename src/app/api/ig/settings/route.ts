import { setSetting } from '@/lib/prisma';
import { handler, body } from '@/lib/api';
import { getAutoSettings } from '@/lib/automation';
import { str } from '@/lib/util';

export const PUT = handler(async req => {
  const b = await body(req), s = await getAutoSettings();
  if (b.has('comments')) s.comments = b.get('comments') === 'on';
  if (b.has('dms')) s.dms = b.get('dms') === 'on';
  if (b.has('welcomeEnabled')) s.welcomeEnabled = b.get('welcomeEnabled') === 'on';
  if (b.has('welcomeText')) s.welcomeText = str(b.get('welcomeText'), 1000) || s.welcomeText;
  await setSetting('automation', s);
  return { message: 'Saved' };
});

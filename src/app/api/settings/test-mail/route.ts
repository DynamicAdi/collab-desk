import { handler } from '@/lib/api';
import { verifySmtp, sendMail } from '@/lib/mail/mailer';
import { env } from '@/lib/env';

export const POST = handler(async (_req, { user }) => {
  await verifySmtp();
  const r = await sendMail(user.email, 'system.test', { subject: `${env.appName}: test email ✓`, html: '<p>Your email settings work.</p>', text: 'Your email settings work.' });
  if (r.status !== 'sent') throw new Error('Send failed: ' + (r as any).error);
  return { message: `Test email sent to ${user.email}` };
}, { role: 'OWNER' });

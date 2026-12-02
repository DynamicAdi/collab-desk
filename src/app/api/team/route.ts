import crypto from 'node:crypto';
import { after } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handler, body, ApiError } from '@/lib/api';
import { hashPassword } from '@/lib/auth';
import { notify, quietly } from '@/lib/notify';
import { str } from '@/lib/util';

// OWNER adds a team member → email: teamTemplates.invite (with a temporary password)
export const POST = handler(async (req, { user }) => {
  const b = await body(req);
  const name = str(b.get('name'), 80), email = str(b.get('email'), 120).toLowerCase();
  const role = b.get('role') === 'OWNER' ? 'OWNER' : 'MANAGER';
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, 'Enter a name and a valid email');
  if (await prisma.user.findUnique({ where: { email } })) throw new ApiError(409, 'That email already has a login');
  const password = crypto.randomBytes(6).toString('base64url');
  const u = await prisma.user.create({ data: { name, email, role, passwordHash: hashPassword(password) } });
  after(() => quietly(notify.teamInvite(u, password, user.name)));
  return { message: `Added. Login details emailed to ${email}.`, tempPassword: password };
}, { role: 'OWNER' });

import crypto from 'node:crypto';
import { after } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handler, body, ApiError } from '@/lib/api';
import { hashPassword } from '@/lib/auth';
import { notify, quietly } from '@/lib/notify';

// { notify: on|off } | { active: on|off } | { role } | { action: 'reset' }
export const PATCH = handler<{ id: string }>(async (req, { params, user }) => {
  const b = await body(req);
  const target = await prisma.user.findUniqueOrThrow({ where: { id: params.id } });
  const owners = await prisma.user.count({ where: { role: 'OWNER', active: true } });
  if (b.get('action') === 'reset') {
    const password = crypto.randomBytes(6).toString('base64url');
    await prisma.user.update({ where: { id: target.id }, data: { passwordHash: hashPassword(password) } });
    after(() => quietly(notify.passwordReset(target, password)));
    return { message: `New password emailed to ${target.email}` };
  }
  const data: Record<string, any> = {};
  if (b.has('notify')) data.notify = b.get('notify') === 'on';
  if (b.has('active')) data.active = b.get('active') === 'on';
  if (b.has('role')) data.role = b.get('role') === 'OWNER' ? 'OWNER' : 'MANAGER';
  const losingOwner = target.role === 'OWNER' && (data.role === 'MANAGER' || data.active === false);
  if (losingOwner && owners <= 1) throw new ApiError(400, 'There must be at least one active owner');
  if (target.id === user.id && data.active === false) throw new ApiError(400, 'You can’t deactivate yourself');
  await prisma.user.update({ where: { id: target.id }, data });
  return { message: 'Saved' };
}, { role: 'OWNER' });

export const DELETE = handler<{ id: string }>(async (_req, { params, user }) => {
  if (params.id === user.id) throw new ApiError(400, 'You can’t remove yourself');
  const t = await prisma.user.findUniqueOrThrow({ where: { id: params.id } });
  if (t.role === 'OWNER' && (await prisma.user.count({ where: { role: 'OWNER' } })) <= 1) throw new ApiError(400, 'There must be at least one owner');
  await prisma.user.delete({ where: { id: params.id } });
  return { message: 'Removed' };
}, { role: 'OWNER' });

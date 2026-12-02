import 'server-only';
import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../env';
import { prisma } from '../prisma';
import type { Mail } from './templates';

const g = globalThis as unknown as { __mailer?: Transporter | null };
function transport() {
  if (g.__mailer !== undefined) return g.__mailer;
  g.__mailer = env.smtp.host
    ? nodemailer.createTransport({ host: env.smtp.host, port: env.smtp.port, secure: env.smtp.secure, auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined })
    : null; // no SMTP configured → emails are logged to the console
  return g.__mailer;
}

export type Attachment = { filename: string; content: Buffer; contentType?: string };

/** Sends one email. Never throws — failures are logged to EmailLog. */
export async function sendMail(to: string | string[], template: string, m: Mail, attachments: Attachment[] = []) {
  const list = [...new Set(([] as string[]).concat(to).map(s => s.trim()).filter(s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)))];
  if (!list.length) return { status: 'skipped' as const };
  const t = transport();
  let status = 'sent', error = '';
  try {
    if (!t) console.log(`[mail:dev] → ${list.join(', ')} | ${m.subject}\n${m.text}\n`);
    else await t.sendMail({ from: env.smtp.from, replyTo: env.smtp.replyTo || undefined, to: list.join(', '), subject: m.subject, html: m.html, text: m.text, attachments });
  } catch (e: any) { status = 'failed'; error = String(e?.message || e).slice(0, 500); console.error('[mail]', error); }
  await prisma.emailLog.create({ data: { to: list.join(', ').slice(0, 500), template, subject: m.subject.slice(0, 300), status, error } }).catch(() => {});
  return { status, error };
}

export async function verifySmtp() { const t = transport(); if (!t) throw new Error('SMTP_HOST is empty — emails only print to the console'); await t.verify(); }

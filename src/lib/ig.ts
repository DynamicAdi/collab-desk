import 'server-only';
import crypto from 'node:crypto';
import { env } from './env';
import { getSetting, setSetting, logActivity } from './prisma';

/** Instagram API with Instagram Login (graph.instagram.com) — no Facebook Page needed.
 *  Needs an Instagram Professional (Business or Creator) account. */
export const SCOPES = ['instagram_business_basic', 'instagram_business_content_publish', 'instagram_business_manage_comments', 'instagram_business_manage_messages'];
const G = () => `${env.ig.graphUrl}/${env.ig.version}`;

export type IgAccount = { userId: string; username: string; name: string; picture: string; followers: number; mediaCount: number; token: string; expiresAt: string; connectedAt: string; subscribed: boolean };
const EMPTY: IgAccount = { userId: '', username: '', name: '', picture: '', followers: 0, mediaCount: 0, token: '', expiresAt: '', connectedAt: '', subscribed: false };
export const getAccount = () => getSetting<IgAccount>('ig', EMPTY);
export const isConnected = async () => !!(await getAccount()).token;
export const disconnect = () => setSetting('ig', EMPTY);

export class IgError extends Error { code?: number; sub?: number; constructor(m: string, code?: number, sub?: number) { super(m); this.code = code; this.sub = sub; } }

async function call<T = any>(url: string, init: RequestInit = {}): Promise<T> {
  const r = await fetch(url, { ...init, cache: 'no-store', signal: AbortSignal.timeout(30_000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || j.error) {
    const e = j.error || {};
    throw new IgError(e.error_user_msg || e.message || j.error_message || `Instagram error ${r.status}`, e.code, e.error_subcode);
  }
  return j as T;
}
async function withToken(path: string, params: Record<string, string> = {}, tok?: string) {
  tok ||= (await getAccount()).token;
  if (!tok) throw new IgError('Instagram is not connected');
  const u = new URL(path.startsWith('http') ? path : G() + path);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  u.searchParams.set('access_token', tok);
  return u.toString();
}
const post = async <T = any>(path: string, params: Record<string, string> = {}) => call<T>(await withToken(path, params), { method: 'POST' });
const postJson = async <T = any>(path: string, body: unknown) =>
  call<T>(await withToken(path), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const getJ = async <T = any>(path: string, params: Record<string, string> = {}, tok?: string) => call<T>(await withToken(path, params, tok));

// ---------- OAuth ----------
export const redirectUri = () => `${env.appUrl}/api/instagram/callback`;
export function authUrl(state: string) {
  const u = new URL('https://www.instagram.com/oauth/authorize');
  u.search = new URLSearchParams({ enable_fb_login: '0', force_authentication: '1', client_id: env.ig.appId, redirect_uri: redirectUri(), response_type: 'code', scope: SCOPES.join(','), state }).toString();
  return u.toString();
}
export async function connectWithCode(code: string) {
  const short = await call<{ access_token: string; user_id: string | number }>('https://api.instagram.com/oauth/access_token', {
    method: 'POST', body: new URLSearchParams({ client_id: env.ig.appId, client_secret: env.ig.appSecret, grant_type: 'authorization_code', redirect_uri: redirectUri(), code: code.replace(/#_$/, '') }),
  });
  const long = await call<{ access_token: string; expires_in: number }>(`https://graph.instagram.com/access_token?${new URLSearchParams({ grant_type: 'ig_exchange_token', client_secret: env.ig.appSecret, access_token: short.access_token })}`);
  const acc: IgAccount = { ...EMPTY, token: long.access_token, expiresAt: new Date(Date.now() + long.expires_in * 1000).toISOString(), connectedAt: new Date().toISOString() };
  const me = await getJ<any>('/me', { fields: 'user_id,username,name,profile_picture_url,followers_count,media_count' }, acc.token);
  Object.assign(acc, { userId: String(me.user_id || short.user_id), username: me.username, name: me.name || '', picture: me.profile_picture_url || '', followers: me.followers_count || 0, mediaCount: me.media_count || 0 });
  await setSetting('ig', acc);
  try { await post('/me/subscribed_apps', { subscribed_fields: 'comments,messages' }); await setSetting('ig', { ...acc, subscribed: true }); }
  catch (e: any) { logActivity(`Instagram connected, but webhook subscribe failed: ${e.message}`, 'instagram'); }
  logActivity(`Instagram @${acc.username} connected`, 'instagram');
  return getAccount();
}
export async function refreshProfile() {
  const me = await getJ<any>('/me', { fields: 'user_id,username,name,profile_picture_url,followers_count,media_count' });
  await setSetting('ig', { ...(await getAccount()), username: me.username, name: me.name || '', picture: me.profile_picture_url || '', followers: me.followers_count || 0, mediaCount: me.media_count || 0 });
}
/** Long-lived tokens last 60 days; refresh when < 10 days left. */
export async function refreshTokenIfNeeded() {
  const a = await getAccount(); if (!a.token || !a.expiresAt) return;
  if (Date.parse(a.expiresAt) - Date.now() > 10 * 864e5) return;
  const r = await call<{ access_token: string; expires_in: number }>(`https://graph.instagram.com/refresh_access_token?${new URLSearchParams({ grant_type: 'ig_refresh_token', access_token: a.token })}`);
  await setSetting('ig', { ...a, token: r.access_token, expiresAt: new Date(Date.now() + r.expires_in * 1000).toISOString() });
}

// ---------- media / publishing ----------
export type IgMedia = { id: string; caption?: string; media_type: string; media_url?: string; thumbnail_url?: string; permalink: string; timestamp: string };
export const recentMedia = async (limit = 24) => (await getJ<{ data: IgMedia[] }>('/me/media', { fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp', limit: String(limit) })).data;
export const createImage = (image_url: string, caption?: string, carouselItem = false) =>
  post<{ id: string }>('/me/media', carouselItem ? { image_url, is_carousel_item: 'true' } : { image_url, caption: caption || '' });
export const createReel = (video_url: string, caption: string) => post<{ id: string }>('/me/media', { media_type: 'REELS', video_url, caption, share_to_feed: 'true' });
export const createCarousel = (children: string[], caption: string) => post<{ id: string }>('/me/media', { media_type: 'CAROUSEL', children: children.join(','), caption });
export const containerStatus = (id: string) => getJ<{ status_code: 'EXPIRED' | 'ERROR' | 'FINISHED' | 'IN_PROGRESS' | 'PUBLISHED'; status?: string }>(`/${id}`, { fields: 'status_code,status' });
export const publishContainer = (creation_id: string) => post<{ id: string }>('/me/media_publish', { creation_id });
export const permalinkOf = async (id: string) => (await getJ<{ permalink: string }>(`/${id}`, { fields: 'permalink' })).permalink;

// ---------- comments & DMs ----------
export const replyToComment = (commentId: string, message: string) => post<{ id: string }>(`/${commentId}/replies`, { message });
export const privateReply = (commentId: string, text: string) => postJson('/me/messages', { recipient: { comment_id: commentId }, message: { text } });
export const sendDm = (igsid: string, text: string) => postJson('/me/messages', { recipient: { id: igsid }, message: { text } });

// ---------- webhooks ----------
export function validSignature(raw: string, header: string | null) {
  if (!env.ig.appSecret || !header?.startsWith('sha256=')) return false;
  const expected = crypto.createHmac('sha256', env.ig.appSecret).update(raw).digest('hex');
  const a = Buffer.from(header.slice(7)), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

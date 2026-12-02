import 'server-only';
import { body, ApiError } from './api';
import { str, keywordsOf } from './util';

export async function commentRuleFields(req: Request) {
  const b = await body(req as any);
  const replies = str(b.get('replies'), 3000).split('\n').map(s => s.trim()).filter(Boolean).slice(0, 10);
  const dmText = str(b.get('dmText'), 1000) || null;
  const [mediaId, ...label] = str(b.get('media'), 600).split('|');
  if (!replies.length && !dmText) throw new ApiError(400, 'Add a reply or a DM message (or both)');
  return { name: str(b.get('name'), 80) || 'Rule', keywords: keywordsOf(str(b.get('keywords'), 1000)), mediaId: mediaId || null, mediaLabel: label.join('|') || null, replies, dmText };
}
export async function dmRuleFields(req: Request) {
  const b = await body(req as any);
  const keywords = keywordsOf(str(b.get('keywords'), 1000)), reply = str(b.get('reply'), 1000);
  if (!keywords.length) throw new ApiError(400, 'Add at least one keyword');
  if (!reply) throw new ApiError(400, 'Write the reply');
  return { keywords, reply };
}

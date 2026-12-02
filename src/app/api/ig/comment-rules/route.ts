import { prisma } from '@/lib/prisma';
import { handler } from '@/lib/api';
import { commentRuleFields } from '@/lib/ig-fields';

export const POST = handler(async req => { await prisma.commentRule.create({ data: await commentRuleFields(req) }); return { message: 'Rule added' }; });

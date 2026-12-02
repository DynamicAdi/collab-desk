import { prisma } from '@/lib/prisma';
import { handler } from '@/lib/api';
import { dmRuleFields } from '@/lib/ig-fields';

export const POST = handler(async req => { await prisma.dmRule.create({ data: await dmRuleFields(req) }); return { message: 'Auto reply added' }; });

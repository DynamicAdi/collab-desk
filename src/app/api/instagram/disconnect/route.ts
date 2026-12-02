import { handler } from '@/lib/api';
import { disconnect } from '@/lib/ig';
import { logActivity } from '@/lib/prisma';
export const POST = handler(async () => { await disconnect(); await logActivity('Instagram disconnected', 'instagram'); return { message: 'Disconnected' }; }, { role: 'OWNER' });

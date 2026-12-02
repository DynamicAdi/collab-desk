import { handler } from '@/lib/api';
import { refreshProfile } from '@/lib/ig';
export const POST = handler(async () => { await refreshProfile(); return { message: 'Updated from Instagram' }; });

import { handler, ApiError } from '@/lib/api';
import { brandFields } from '@/lib/fields';
import { createBrand } from '@/lib/data';

export const POST = handler(async req => {
  const d = await brandFields(req);
  if (!d.name) throw new ApiError(400, 'Brand name is needed');
  if (d.gstin && !/^\d{2}[A-Z0-9]{13}$/.test(d.gstin)) throw new ApiError(400, 'GSTIN should be 15 characters, e.g. 29AAACV1234K1Z2');
  const brand = await createBrand(d);
  return { message: 'Brand added', id: brand.id };
});

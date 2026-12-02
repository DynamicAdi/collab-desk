const reservedUsernames = new Set([
  'about',
  'account',
  'admin',
  'api',
  'auto-comments',
  'auto-dm',
  'brands',
  'collabs',
  'dashboard',
  'deliverables',
  'help',
  'home',
  'icon.svg',
  'instagram',
  'invoices',
  'login',
  'media',
  'payments',
  'pricing',
  'profile',
  'register',
  'requests',
  'robots.txt',
  'schedule',
  'settings',
  'sitemap.xml',
  'support',
  't',
  'terms',
]);

export function normalizeUsername(value: unknown) {
  return String(value ?? '').trim().replace(/^@+/, '').toLowerCase();
}

export function usernameValidationError(value: string) {
  if (value.length < 3 || value.length > 30) return 'Use 3–30 characters.';
  if (!/^[a-z0-9._]+$/.test(value)) return 'Use only letters, numbers, periods, and underscores.';
  if (value.startsWith('.') || value.endsWith('.') || value.includes('..')) return 'Periods cannot be at the beginning, end, or repeated.';
  if (reservedUsernames.has(value)) return 'That username is reserved.';
  return '';
}

export function isPublicUsername(value: string) {
  return usernameValidationError(normalizeUsername(value)) === '';
}

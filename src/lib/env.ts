import path from 'node:path';

const e = process.env;

export const env = {
  appUrl: (e.APP_URL || 'http://localhost:3000').replace(/\/$/, ''),
  appName: e.APP_NAME || 'Collab Desk',
  tz: e.APP_TIMEZONE || 'Asia/Kolkata',
  sessionSecret: e.SESSION_SECRET || '',
  uploadDir: path.resolve(/* turbopackIgnore: true */ process.cwd(), e.UPLOAD_DIR || 'uploads'),
  brandRequests: (e.FEATURE_BRAND_REQUESTS ?? 'true') === 'true',
  smtp: {
    host: e.SMTP_HOST || '',
    port: +(e.SMTP_PORT || 465),
    secure: (e.SMTP_SECURE ?? 'true') === 'true',
    user: e.SMTP_USER || '',
    pass: e.SMTP_PASS || '',
    from: e.MAIL_FROM || 'Collab Desk <no-reply@localhost>',
    replyTo: e.MAIL_REPLY_TO || '',
  },
  ig: {
    appId: e.IG_APP_ID || '',
    appSecret: e.IG_APP_SECRET || '',
    version: e.IG_API_VERSION || 'v24.0',
    verifyToken: e.IG_WEBHOOK_VERIFY_TOKEN || '',
    graphUrl: (e.IG_GRAPH_URL || 'https://graph.instagram.com').replace(/\/$/, ''), // override only for testing
  },
  cronSecret: e.CRON_SECRET || '',
};

export const igConfigured = () => !!(env.ig.appId && env.ig.appSecret);

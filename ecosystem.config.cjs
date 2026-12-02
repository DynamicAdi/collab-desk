// PM2 process file — `pm2 start ecosystem.config.cjs` (one entry per creator instance)
module.exports = {
  apps: [
    {
      name: 'collab-desk',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000',
      cwd: __dirname,
      instances: 1, // keep 1: the built-in scheduler runs inside this process
      autorestart: true,
      env: { NODE_ENV: 'production' },
    },
  ],
};

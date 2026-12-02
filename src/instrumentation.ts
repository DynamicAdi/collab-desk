// Starts the auto-publish worker when the Node server boots (`next start` / standalone server.js)
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.DISABLE_WORKER !== '1') {
    const { startWorker } = await import('./lib/scheduler');
    startWorker();
  }
}

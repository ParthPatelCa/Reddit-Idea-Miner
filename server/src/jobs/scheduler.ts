import { runPollOnce } from './worker.js';

let timer: NodeJS.Timeout | null = null;

export function startScheduler() {
  const seconds = Number(process.env.POLL_EVERY_SECONDS || 300);
  const tick = async () => {
    try {
      await runPollOnce();
    } catch (e) {
      console.error('Poll error', e);
    } finally {
      timer = setTimeout(tick, seconds * 1000);
    }
  };
  tick();
}

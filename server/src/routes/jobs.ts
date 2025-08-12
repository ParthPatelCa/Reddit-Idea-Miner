import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { runPollOnce } from '../jobs/worker.js';
import { sendWeeklyDigest } from '../services/mailer.js';

const router = express.Router();

router.post('/poll', requireAuth, async (_req, res) => {
  await runPollOnce();
  res.json({ ok: true });
});

router.post('/digest', requireAuth, async (req, res) => {
  const { to } = req.body;
  await sendWeeklyDigest(String(to || ''));
  res.json({ ok: true });
});

export default router;

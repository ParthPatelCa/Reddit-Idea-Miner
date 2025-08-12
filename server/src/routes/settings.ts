import express from 'express';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, async (_req, res) => {
  const subs = await prisma.subreddit.findMany({ orderBy: { name: 'asc' } });
  const keys = await prisma.keyword.findMany({ orderBy: { weight: 'desc' } });
  res.json({ subreddits: subs, keywords: keys });
});

router.post('/subreddits', requireAuth, async (req, res) => {
  const { name, active } = req.body;
  if (!name) return res.status(400).json({ error: 'Missing name' });
  const row = await prisma.subreddit.upsert({
    where: { name },
    create: { name, active: active ?? true },
    update: { active: active ?? true }
  });
  res.json(row);
});

router.post('/keywords', requireAuth, async (req, res) => {
  const { pattern, weight } = req.body;
  if (!pattern) return res.status(400).json({ error: 'Missing pattern' });
  const row = await prisma.keyword.create({ data: { pattern, weight: Number(weight || 1) } });
  res.json(row);
});

router.delete('/keywords/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  await prisma.keyword.delete({ where: { id } });
  res.json({ ok: true });
});

export default router;

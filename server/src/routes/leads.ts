import express from 'express';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { stringify } from 'csv-stringify';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const { q, minScore = '0', sub, tag } = req.query as any;
  const where: any = { score: { gte: Number(minScore) } };
  if (sub) {
    const s = await prisma.subreddit.findUnique({ where: { name: String(sub) } });
    if (s) where.subredditId = s.id;
  }
  if (tag) where.tags = { contains: String(tag) };

  if (q) {
    where.OR = [
      { title: { contains: String(q), mode: 'insensitive' } },
      { body: { contains: String(q), mode: 'insensitive' } }
    ];
  }

  const leads = await prisma.lead.findMany({
    where,
    orderBy: { postedAt: 'desc' },
    include: { subreddit: true },
    take: 500
  });
  res.json(leads);
});

router.get('/export.csv', requireAuth, async (req, res) => {
  const leads = await prisma.lead.findMany({
    orderBy: { postedAt: 'desc' },
    include: { subreddit: true },
    take: 1000
  });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
  const stringifier = stringify({ header: true, columns: ['id','score','tags','subreddit','title','url','author','postedAt'] });
  stringifier.pipe(res);
  for (const l of leads) {
    stringifier.write([l.id, l.score, l.tags, l.subreddit.name, l.title, l.url, l.author, l.postedAt.toISOString()]);
  }
  stringifier.end();
});

export default router;

import express from 'express';
import { prisma } from '../prisma.js';
import crypto from 'crypto';

const router = express.Router();

function hash(pw: string) {
  return crypto.createHash('sha256').update(pw).digest('hex');
}

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.password !== hash(password)) return res.status(401).json({ error: 'Invalid credentials' });
  (req.session as any).userId = user.id;
  res.json({ ok: true });
});

router.post('/logout', async (req, res) => {
  req.session.destroy(() => {});
  res.json({ ok: true });
});

export default router;

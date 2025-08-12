import 'dotenv/config';
import crypto from 'crypto';
import { prisma } from '../prisma.js';

function hash(pw: string) {
  return crypto.createHash('sha256').update(pw).digest('hex');
}

async function main() {
  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD || 'adminadmin';
  await prisma.user.upsert({
    where: { email },
    create: { email, password: hash(password) },
    update: { password: hash(password) }
  });

  const subs = (process.env.DEFAULT_SUBREDDITS || 'r/Shopify').split(',').map(s => s.trim()).filter(Boolean);
  for (const name of subs) {
    await prisma.subreddit.upsert({
      where: { name },
      create: { name, active: true },
      update: { active: true }
    });
  }

  const defaults = [
    { pattern: "would\s+pay", weight: 6 },
    { pattern: "any\s+tool\s+for", weight: 5 },
    { pattern: "recommend\s+(a\s+)?service", weight: 4 },
    { pattern: "automation|automate|script\s+to", weight: 3 },
    { pattern: "api|integrat(e|ion)", weight: 2 }
  ];
  for (const k of defaults) await prisma.keyword.create({ data: k });

  console.log('Seed complete with admin and initial settings.');
}

main().finally(() => prisma.$disconnect());

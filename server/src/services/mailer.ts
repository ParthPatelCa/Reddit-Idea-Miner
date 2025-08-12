import nodemailer from 'nodemailer';
import { prisma } from '../prisma.js';

export async function sendWeeklyDigest(to: string) {
  const top = await prisma.lead.findMany({
    orderBy: { score: 'desc' },
    take: 20,
    include: { subreddit: true }
  });

  const html = [`<h2>Top leads</h2><ol>`,
    ...top.map(l => `<li>[${l.score}] <b>${l.subreddit.name}</b> — ${escapeHtml(l.title)} <a href="${l.url}">link</a></li>`),
    `</ol>`
  ].join('\n');

  const t = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });

  await t.sendMail({
    from: process.env.SMTP_FROM || 'noreply@example.com',
    to: to || process.env.ADMIN_EMAIL,
    subject: 'Weekly Paid Pain Leads',
    html
  });
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c] as string));
}

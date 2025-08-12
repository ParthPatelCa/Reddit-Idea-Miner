import { prisma } from '../prisma.js';

function normalizeText(s: string) {
  return (s || '').trim().replace(/\s+/g, ' ');
}

// crude similarity key for de-duplication across minor edits and reposts
function nearKey(title: string, body: string) {
  const t = normalizeText(title).toLowerCase().slice(0, 120);
  const b = normalizeText(body).toLowerCase().slice(0, 200);
  return `${t}|${b}`;
}

export async function upsertLead(lead: any) {
  const key = nearKey(lead.title, lead.body);
  const existing = await prisma.lead.findFirst({
    where: { OR: [{ redditId: lead.redditId }, { title: { contains: lead.title.slice(0, 32) } }] }
  });

  if (existing) {
    await prisma.lead.update({
      where: { id: existing.id },
      data: {
        title: lead.title,
        body: lead.body,
        url: lead.url,
        author: lead.author,
        subredditId: lead.subredditId,
        score: Math.max(existing.score, lead.score),
        tags: [existing.tags, lead.tags].filter(Boolean).join(',')
      }
    });
    return;
  }

  await prisma.lead.create({
    data: {
      redditId: lead.redditId,
      title: lead.title,
      body: lead.body,
      url: lead.url,
      author: lead.author,
      subredditId: lead.subredditId,
      score: lead.score,
      tags: lead.tags,
      postedAt: lead.postedAt
    }
  });
}

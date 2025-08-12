import fetch from 'node-fetch';
import { prisma } from '../prisma.js';
import { scoreAndTag } from '../services/scorer.js';
import { upsertLead } from '../services/upsertLead.js';

const USER_AGENT = 'PaidPainMiner/0.1 by yourname';

async function fetchSubJson(sub: string) {
  const name = sub.replace(/^\//, '');
  const url = `https://www.reddit.com/${name}.json?limit=50`;
  const r = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!r.ok) throw new Error(`Fetch failed ${r.status}`);
  return r.json();
}

function toLeadObjects(subredditId: number, data: any) {
  const items: any[] = [];
  for (const child of data.data.children) {
    const d = child.data;
    items.push({
      redditId: d.name,
      title: d.title || '',
      body: d.selftext || '',
      url: `https://www.reddit.com${d.permalink}`,
      author: d.author || 'unknown',
      subredditId,
      postedAt: new Date(d.created_utc * 1000)
    });
  }
  return items;
}

export async function runPollOnce() {
  const subs = await prisma.subreddit.findMany({ where: { active: true } });
  for (const sub of subs) {
    try {
      const json = await fetchSubJson(sub.name);
      const leads = toLeadObjects(sub.id, json);
      for (const lead of leads) {
        const scored = await scoreAndTag(lead);
        if (scored.score <= 0) continue;
        await upsertLead(scored);
      }
      // Gentle pause between subs to avoid hammering the API.
      await new Promise(r => setTimeout(r, 1500));
    } catch (e) {
      console.error('Subreddit poll failed', sub.name, e);
    }
  }
}

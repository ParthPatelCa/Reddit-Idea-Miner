import { prisma } from '../prisma.js';

const TAG_RULES: { tag: string, regex: RegExp, weight: number }[] = [
  { tag: 'tool_request', regex: /any\s+tool\s+for|tool\s+that\s+does/i, weight: 5 },
  { tag: 'willing_to_pay', regex: /would\s+pay|happy\s+to\s+pay|budget\s+for/i, weight: 6 },
  { tag: 'looking_for_service', regex: /hire|looking\s+for\s+(a\s+)?service|recommend\s+someone/i, weight: 4 },
  { tag: 'integration_problem', regex: /integrat(e|ion)|connect\s+to|api\s+for/i, weight: 3 },
  { tag: 'automation', regex: /automate|automation|script\s+to/i, weight: 3 }
];

export async function scoreAndTag(lead: any) {
  const keywords = await prisma.keyword.findMany();
  let score = 0;
  const tags = new Set<string>();
  const hay = `${lead.title}\n${lead.body}`;

  for (const rule of TAG_RULES) {
    if (rule.regex.test(hay)) {
      score += rule.weight;
      tags.add(rule.tag);
    }
  }

  for (const k of keywords) {
    try {
      const re = new RegExp(k.pattern, 'i');
      if (re.test(hay)) score += k.weight;
    } catch {
      if (hay.toLowerCase().includes(k.pattern.toLowerCase())) score += k.weight;
    }
  }

  return { ...lead, score, tags: Array.from(tags).join(',') };
}

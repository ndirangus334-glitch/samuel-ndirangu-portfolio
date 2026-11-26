/**
 * Local, rule-based question answering over the portfolio knowledge base.
 * It scores each intent by the phrases a question contains and refuses to
 * answer anything the portfolio doesn't cover.
 */
import { contact } from '../data/portfolio';
import { contactReply, intents, listedTech, unavailableTopics, unlistedTech, type AssistantReply } from './knowledge';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function normalize(question: string): string {
  return ` ${question
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9#+.'\-\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `;
}

/** Whole-word match; a trailing * makes it a prefix match. */
function matchWord(text: string, pattern: string): boolean {
  const prefix = pattern.endsWith('*');
  const p = escape(prefix ? pattern.slice(0, -1) : pattern);
  return new RegExp(`(^|[^a-z0-9#+])${p}${prefix ? '' : '(?=$|[^a-z0-9#+])'}`).test(text);
}

/** Intent phrases: prefix match for words of 4+ letters, whole word for short ones. */
function matchIntent(text: string, pattern: string): boolean {
  return matchWord(text, pattern.length >= 4 ? `${pattern}*` : pattern);
}

const fallback = (): AssistantReply => ({
  paragraphs: [
    "I don't have that information. This portfolio covers Samuel's background, skills, projects, AI experience, remote work and contact details, but not that.",
    `You could ask Samuel directly at ${contact.email}.`,
  ],
  actions: [{ label: 'Go to Contact', href: '#contact' }],
  grounded: false,
});

function techReply(listed: string[], unlisted: string[]): AssistantReply {
  const paragraphs: string[] = [];
  for (const key of listed) paragraphs.push(`Yes. ${listedTech[key]}`);
  if (unlisted.length) {
    const names = [...new Set(unlisted.map((k) => unlistedTech[k]))];
    const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
    paragraphs.push(
      `${list} ${names.length === 1 ? "isn't" : "aren't"} listed in Samuel's portfolio, so I can't confirm experience with ${names.length === 1 ? 'it' : 'them'}. His listed languages are Python and JavaScript, with React, HTML and CSS on the frontend.`,
    );
    if (unlisted.some((k) => ['sql', 'mysql', 'postgres', 'postgresql'].includes(k))) {
      paragraphs.push('His Smart Farm Produce Management System project does use Supabase.');
    }
    paragraphs.push(`For anything not listed, you can ask him at ${contact.email}.`);
  }
  return { paragraphs, actions: [{ label: 'Explore Skills', href: '#skills' }], grounded: unlisted.length === 0 };
}

export function answerLocally(question: string): AssistantReply[] {
  const text = normalize(question);
  if (!text.trim()) return [{ paragraphs: ['Ask me anything about Samuel\'s work, skills or projects.'], grounded: true }];

  const words = text.trim().split(' ').length;
  if (words <= 4 && /^ (hi|hello|hey|hiya|howdy|good (morning|afternoon|evening))\b/.test(text)) {
    return [
      {
        paragraphs: ["Hello! I can answer questions about Samuel's background, skills, projects, AI experience and how to contact him. What would you like to know?"],
        grounded: true,
      },
    ];
  }
  if (words <= 5 && /\b(thanks|thank you|thx|cheers|great|awesome|perfect)\b/.test(text)) {
    return [{ paragraphs: ["You're welcome. Is there anything else you'd like to know about Samuel?"], grounded: true }];
  }

  const unlisted = Object.keys(unlistedTech).filter((k) => matchWord(text, k));
  const listed = Object.keys(listedTech).filter((k) => matchWord(text, k));
  if (unlisted.length) return [techReply(listed, unlisted)];

  for (const topic of unavailableTopics) {
    if (topic.patterns.some((p) => matchWord(text, p))) {
      if (topic.topic === 'a phone number') {
        return [
          {
            ...contactReply(),
            paragraphs: ["Samuel's phone number is on his CV, which you can download from this site. " + contactReply().paragraphs[0]],
            actions: [{ label: 'Download CV', href: 'cv' }, ...(contactReply().actions ?? [])],
          },
        ];
      }
      return [
        {
          paragraphs: [
            `The portfolio doesn't include information about ${topic.topic}, so I can't answer that.`,
            `You can ask Samuel directly at ${contact.email}.`,
          ],
          actions: [{ label: 'Go to Contact', href: '#contact' }],
          grounded: false,
        },
      ];
    }
  }

  const scored = intents
    .map((intent, order) => ({
      intent,
      order,
      score: intent.patterns.reduce((sum, p) => {
        const [phrase, weight] = typeof p === 'string' ? [p, 1] : p;
        return matchIntent(text, phrase) ? sum + weight : sum;
      }, 0),
    }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order);

  const best = scored[0];
  if (listed.length && (!best || best.score < 2)) return [techReply(listed, [])];
  if (!best || best.score < 1) return [fallback()];

  const replies = [best.intent.reply()];
  // A second, clearly separate question in the same message ("skills and how to contact him").
  const pairs = [
    ['english', 'languages'],
    ['education', 'location'],
    ['it', 'experience'],
    ['it', 'location'],
    ['experience', 'location'],
  ];
  const overlapping = (a: string, b: string) => pairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
  const second = scored.find(
    (s) =>
      s.intent.id !== best.intent.id &&
      s.score >= 2 &&
      best.score >= 2 &&
      !s.intent.id.startsWith('project') &&
      !overlapping(s.intent.id, best.intent.id),
  );
  if (second && !best.intent.id.startsWith('project')) replies.push(second.intent.reply());
  return replies;
}

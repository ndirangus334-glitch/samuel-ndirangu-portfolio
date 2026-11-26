/**
 * EXAMPLE serverless function for connecting the portfolio assistant to a real
 * AI model. It is not used by default and has not been deployed or tested.
 *
 * How to use (Vercel shown; Netlify and Cloudflare are similar):
 *   1. Rename to api/assistant.ts.
 *   2. Set ANTHROPIC_API_KEY (and optionally ANTHROPIC_MODEL) in your hosting
 *      provider's environment variables. The key stays on the server.
 *   3. In src/data/portfolio.ts set assistantConfig.mode = 'remote'.
 *
 * The model is told to answer only from the portfolio knowledge and to say
 * when something isn't covered, matching the local assistant's behaviour.
 */
import { buildKnowledgeText } from '../src/assistant/knowledge';

export const config = { runtime: 'edge' };

interface Body {
  question?: string;
  history?: { role: 'user' | 'assistant'; text: string }[];
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return Response.json({ error: 'Assistant backend is not configured' }, { status: 503 });

  const body = (await req.json().catch(() => ({}))) as Body;
  const question = (body.question ?? '').slice(0, 1000);
  if (!question) return Response.json({ error: 'Missing question' }, { status: 400 });

  const system = [
    "You are Samuel's AI Portfolio Assistant on Samuel Ndirangu's portfolio website.",
    'Answer only from the portfolio information below. If the answer is not in it, say that the portfolio does not include that information and suggest emailing Samuel. Never invent employers, qualifications, clients, results or dates.',
    'Keep answers short and plain.',
    '',
    buildKnowledgeText(),
  ].join('\n');

  const messages = [
    ...(body.history ?? []).slice(-8).map((m) => ({ role: m.role, content: m.text })),
    { role: 'user', content: question },
  ];

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-5-5',
      max_tokens: 400,
      system,
      messages,
    }),
  });
  if (!res.ok) return Response.json({ error: 'Upstream error' }, { status: 502 });
  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  const answer = data.content?.find((c) => c.type === 'text')?.text ?? '';
  return Response.json({ answer });
}

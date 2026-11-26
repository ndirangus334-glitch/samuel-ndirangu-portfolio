/**
 * Where the assistant's answers come from.
 *
 * - localProvider (default): rule-based answers from the portfolio data, in the browser.
 * - remoteProvider: POSTs to your own backend endpoint (for example the serverless
 *   function in api/assistant.example.ts), which holds the AI API key. Never put an
 *   API key in frontend code. If the endpoint fails, it falls back to local answers.
 *
 * Switch with assistantConfig.mode in data/portfolio.ts.
 */
import { assistantConfig } from '../data/portfolio';
import { answerLocally } from './engine';
import type { AssistantReply } from './knowledge';

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AssistantProvider {
  ask(question: string, history: ChatTurn[]): Promise<AssistantReply[]>;
}

export const localProvider: AssistantProvider = {
  async ask(question) {
    return answerLocally(question);
  },
};

export function remoteProvider(endpoint: string): AssistantProvider {
  return {
    async ask(question, history) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question, history: history.slice(-8) }),
        });
        if (!res.ok) throw new Error(`Assistant endpoint returned ${res.status}`);
        const data = (await res.json()) as { answer?: unknown };
        const answer = typeof data.answer === 'string' ? data.answer.trim() : '';
        if (!answer) throw new Error('Empty answer');
        return [{ paragraphs: answer.split(/\n{2,}/), grounded: true }];
      } catch {
        return answerLocally(question);
      }
    },
  };
}

export function getProvider(): AssistantProvider {
  return assistantConfig.mode === 'remote' ? remoteProvider(assistantConfig.endpoint) : localProvider;
}

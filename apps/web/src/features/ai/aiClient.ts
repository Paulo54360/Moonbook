import { loadAiConfig } from './aiConfig';
import { requireAiEnabled } from './aiGate';

export interface ChatMessage {
  role: 'system' | 'user';
  content: string;
}

export class AiRequestError extends Error {
  constructor(readonly reason: 'config' | 'network' | 'auth' | 'response') {
    super(reason);
  }
}

/** Seul point d'envoi vers un service d'IA : format « chat completions », clé de l'auteur, rien sans activation. */
export async function chat(messages: ChatMessage[], signal?: AbortSignal): Promise<string> {
  requireAiEnabled();
  const config = loadAiConfig();
  if (!config) throw new AiRequestError('config');
  let response: Response;
  try {
    response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(config.apiKey ? { authorization: `Bearer ${config.apiKey}` } : {}) },
      body: JSON.stringify({ model: config.model, messages }),
      signal,
    });
  } catch {
    throw new AiRequestError('network');
  }
  if (response.status === 401 || response.status === 403) throw new AiRequestError('auth');
  if (!response.ok) throw new AiRequestError('response');
  const body = (await response.json().catch(() => null)) as { choices?: { message?: { content?: unknown } }[] } | null;
  const content = body?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) throw new AiRequestError('response');
  return content;
}

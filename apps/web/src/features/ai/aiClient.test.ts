import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { chat } from './aiClient';
import { AiDisabledError, setAiEnabled } from './aiGate';
import { saveAiConfig } from './aiConfig';

const messages = [{ role: 'user' as const, content: 'Bonjour' }];

describe('envoi vers le service d’IA', () => {
  beforeEach(() => {
    localStorage.clear();
    saveAiConfig({ baseUrl: 'https://api.exemple.com/v1', model: 'm', apiKey: 'sk-1' });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('n’émet aucune requête tant que l’IA est désactivée', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(chat(messages)).rejects.toBeInstanceOf(AiDisabledError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('envoie la clé de l’auteur au service choisi et lit la réponse', async () => {
    setAiEnabled(true);
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ choices: [{ message: { content: 'Salut' } }] })));
    vi.stubGlobal('fetch', fetchMock);
    await expect(chat(messages)).resolves.toBe('Salut');
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.exemple.com/v1/chat/completions');
    expect((init.headers as Record<string, string>).authorization).toBe('Bearer sk-1');
  });

  it('distingue clé refusée et panne réseau', async () => {
    setAiEnabled(true);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 401 })));
    await expect(chat(messages)).rejects.toMatchObject({ reason: 'auth' });
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await expect(chat(messages)).rejects.toMatchObject({ reason: 'network' });
  });
});

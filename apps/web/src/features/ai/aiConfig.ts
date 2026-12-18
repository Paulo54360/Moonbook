const KEY = 'moonbook.aiConfig';

export interface AiConfig {
  baseUrl: string;
  model: string;
  apiKey: string;
}

export class AiConfigError extends Error {
  constructor(readonly reason: 'url' | 'insecure') {
    super(reason);
  }
}

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/** Normalise l'adresse du service ; la clé ne circule jamais en clair hors de l'appareil. */
export function normalizeBaseUrl(input: string): string {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new AiConfigError('url');
  }
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && LOCAL_HOSTS.has(url.hostname))) throw new AiConfigError('insecure');
  return url.toString().replace(/\/+$/, '');
}

/** Stockée sur l'appareil seulement : hors base de données, donc jamais synchronisée ni exportée (AD-6). */
export function loadAiConfig(): AiConfig | null {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<AiConfig> | null;
    return stored?.baseUrl && stored.model ? { baseUrl: stored.baseUrl, model: stored.model, apiKey: stored.apiKey ?? '' } : null;
  } catch {
    return null;
  }
}

export function saveAiConfig(config: AiConfig): void {
  localStorage.setItem(KEY, JSON.stringify({ baseUrl: normalizeBaseUrl(config.baseUrl), model: config.model.trim(), apiKey: config.apiKey.trim() }));
}

export function clearAiConfig(): void {
  localStorage.removeItem(KEY);
}

import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../db/db';
import { eraseEverything } from '../../db/books';
import { AiConfigError, clearAiConfig, loadAiConfig, normalizeBaseUrl, saveAiConfig } from './aiConfig';

describe('configuration de l’IA', () => {
  beforeEach(() => localStorage.clear());

  it('enregistre puis efface la clé sur l’appareil', () => {
    saveAiConfig({ baseUrl: 'https://api.mistral.ai/v1/', model: ' m ', apiKey: ' secret ' });
    expect(loadAiConfig()).toEqual({ baseUrl: 'https://api.mistral.ai/v1', model: 'm', apiKey: 'secret' });
    clearAiConfig();
    expect(loadAiConfig()).toBeNull();
  });

  it('refuse une adresse invalide ou non sécurisée, sauf en local', () => {
    expect(() => normalizeBaseUrl('pas une adresse')).toThrow(AiConfigError);
    expect(() => normalizeBaseUrl('http://exemple.com/v1')).toThrow(AiConfigError);
    expect(normalizeBaseUrl('http://localhost:11434/v1')).toBe('http://localhost:11434/v1');
  });

  it('ne met la clé dans aucune table de la base (donc ni synchronisation ni archive)', async () => {
    saveAiConfig({ baseUrl: 'https://api.openai.com/v1', model: 'm', apiKey: 'sk-test-123' });
    const rows = await Promise.all(db.tables.map((table) => table.toArray()));
    expect(JSON.stringify(rows)).not.toContain('sk-test-123');
  });

  it('est effacée avec « Tout effacer de cet appareil »', async () => {
    saveAiConfig({ baseUrl: 'https://api.openai.com/v1', model: 'm', apiKey: 'k' });
    await eraseEverything();
    expect(loadAiConfig()).toBeNull();
  });
});

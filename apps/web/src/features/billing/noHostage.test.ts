import { beforeEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import type { SubscriptionStatus } from '@moonbook/shared';
import { db } from '../../db/db';
import { FRAGMENT, openChapterDoc } from '../../db/chapterDoc';
import { chaptersOf } from '../../db/chapters';
import { createSheet } from '../../db/sheets';
import { loadBookContent } from '../export/bookData';
import { plainText } from '../../lib/chapterContent';
import { exportArchive } from '../export/archive';
import { bookToDocx, bookToEpub, bookToMarkdown } from '../export/formats';
import { makeBook, resetDb } from '../../test/helpers';
import { setSubscriptionState } from './subscription';

const EXPIRED_STATUS: SubscriptionStatus = {
  tier: 'expired',
  effectiveTier: 'expired',
  trialStartedAt: '2026-11-01T00:00:00.000Z',
  trialEndsAt: '2026-11-15T00:00:00.000Z',
  trialDaysRemaining: null,
  currentPeriodEnd: null,
  cancelAtPeriodEnd: false,
  provider: 'none',
  limits: {
    tier: 'expired',
    monthlyPriceEur: 0,
    maxBooks: 1,
    maxStorageMb: 0,
    maxCollaboratorsPerBook: 0,
    syncEnabled: false,
    collabEnabled: false,
    advancedMapsEnabled: true,
  },
};

beforeEach(async () => {
  await resetDb();
  setSubscriptionState(EXPIRED_STATUS);
});

describe('aucune prise d’otage des données (Story 9.5)', () => {
  it('autorise la lecture et tous les exports (archive, Markdown, DOCX, EPUB) quand l’abonnement est expiré', async () => {
    const book = await makeBook('Le Phare', 'Une gardienne veille sur la mer');
    const [chapter] = await chaptersOf(book.id);
    const opened = openChapterDoc(chapter!.id);
    await opened.ready;
    opened.doc.transact(() => {
      const p = new Y.XmlElement('paragraph');
      const text = new Y.XmlText();
      text.insert(0, 'La lampe du phare resta allumée toute la nuit.');
      p.insert(0, [text]);
      opened.doc.getXmlFragment(FRAGMENT).insert(0, [p]);
    });
    await opened.close();
    await createSheet(book.id, 'character', 'Lina');

    // Lecture complète
    const content = await loadBookContent(book.id);
    expect(content.book.title).toBe('Le Phare');
    expect(plainText(content.chapters[0]?.blocks ?? [])).toContain('lampe du phare');
    expect(await db.sheets.where('bookId').equals(book.id).count()).toBe(2);

    // Tous les exports réussissent
    const md = bookToMarkdown(content);
    expect(md).toContain('Le Phare');
    expect(md).toContain('La lampe du phare');

    const docx = await bookToDocx(content);
    expect(docx.size).toBeGreaterThan(0);

    const epub = await bookToEpub(content, 'fr');
    expect(epub.size).toBeGreaterThan(0);

    const archive = await exportArchive(book.id);
    expect(archive.size).toBeGreaterThan(0);
  });
});

import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { blocksFromDoc, blocksFromUpdate, countWords, lastSentence, plainText, writeBlocks, type Block } from './chapterContent';

const blocks: Block[] = [
  { type: 'heading', runs: [{ text: 'Le départ' }] },
  { type: 'paragraph', runs: [{ text: 'Elle partit ' }, { text: 'seule', italic: true }, { text: '.' }] },
  { type: 'quote', runs: [{ text: 'Reviens', bold: true }] },
];

describe('contenu de chapitre', () => {
  it('écrit puis relit des blocs depuis un document Yjs', () => {
    const doc = new Y.Doc();
    writeBlocks(doc, blocks);
    const read = blocksFromDoc(doc);
    expect(read.map((b) => b.type)).toEqual(['heading', 'paragraph', 'quote']);
    expect(read[1]?.runs.find((r) => r.italic)?.text).toBe('seule');
    expect(blocksFromUpdate(Y.encodeStateAsUpdate(doc))).toEqual(read);
  });

  it('compte les mots et retrouve la dernière phrase', () => {
    expect(countWords('  un deux\ntrois  ')).toBe(3);
    expect(countWords('')).toBe(0);
    expect(lastSentence('Première. Deuxième phrase ! Et la fin')).toBe('Et la fin');
    expect(plainText(blocks)).toContain('Elle partit seule.');
  });
});

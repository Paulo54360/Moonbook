import * as Y from 'yjs';
import { FRAGMENT } from '../db/chapterDoc';

export interface Run {
  text: string;
  bold?: boolean;
  italic?: boolean;
}

export type BlockType = 'paragraph' | 'heading' | 'listItem' | 'quote';

export interface Block {
  type: BlockType;
  runs: Run[];
}

function runsOf(text: Y.XmlText): Run[] {
  const delta = text.toDelta() as { insert: unknown; attributes?: Record<string, unknown> }[];
  return delta
    .filter((op) => typeof op.insert === 'string')
    .map((op) => ({
      text: op.insert as string,
      bold: Boolean(op.attributes?.bold),
      italic: Boolean(op.attributes?.italic),
    }));
}

function inlineRuns(element: Y.XmlElement): Run[] {
  return element.toArray().flatMap((child) => {
    if (child instanceof Y.XmlText) return runsOf(child);
    if (child instanceof Y.XmlElement && child.nodeName === 'hardBreak') return [{ text: '\n' }];
    if (child instanceof Y.XmlElement) return inlineRuns(child);
    return [];
  });
}

function collect(element: Y.XmlElement, blocks: Block[], inherited?: BlockType): void {
  switch (element.nodeName) {
    case 'paragraph':
      blocks.push({ type: inherited ?? 'paragraph', runs: inlineRuns(element) });
      return;
    case 'heading':
      blocks.push({ type: 'heading', runs: inlineRuns(element) });
      return;
    case 'listItem':
      element.toArray().forEach((child) => child instanceof Y.XmlElement && collect(child, blocks, 'listItem'));
      return;
    case 'blockquote':
      element.toArray().forEach((child) => child instanceof Y.XmlElement && collect(child, blocks, 'quote'));
      return;
    default:
      element.toArray().forEach((child) => child instanceof Y.XmlElement && collect(child, blocks, inherited));
  }
}

export function blocksFromDoc(doc: Y.Doc): Block[] {
  const blocks: Block[] = [];
  doc
    .getXmlFragment(FRAGMENT)
    .toArray()
    .forEach((child) => child instanceof Y.XmlElement && collect(child, blocks));
  return blocks;
}

export function blocksFromUpdate(update: Uint8Array): Block[] {
  const doc = new Y.Doc();
  Y.applyUpdate(doc, update);
  const blocks = blocksFromDoc(doc);
  doc.destroy();
  return blocks;
}

export function blockText(block: Block): string {
  return block.runs.map((run) => run.text).join('');
}

export function plainText(blocks: Block[]): string {
  return blocks.map(blockText).join('\n\n');
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

export function lastSentence(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  const sentences = trimmed.split(/(?<=[.!?…»])\s+/);
  const last = sentences[sentences.length - 1] ?? '';
  return last.length > 180 ? `…${last.slice(-180)}` : last;
}

/** Construit un fragment Yjs au format ProseMirror à partir de blocs (import). */
export function writeBlocks(doc: Y.Doc, blocks: Block[]): void {
  const fragment = doc.getXmlFragment(FRAGMENT);
  doc.transact(() => {
    const listItems: Y.XmlElement[] = [];
    const flushList = () => {
      if (!listItems.length) return;
      const list = new Y.XmlElement('bulletList');
      list.insert(0, listItems.splice(0));
      fragment.push([list]);
    };
    for (const block of blocks) {
      const paragraph = new Y.XmlElement(block.type === 'heading' ? 'heading' : 'paragraph');
      if (block.type === 'heading') paragraph.setAttribute('level', 2 as unknown as string);
      const text = new Y.XmlText();
      let offset = 0;
      for (const run of block.runs) {
        text.insert(offset, run.text, { bold: run.bold ? {} : null, italic: run.italic ? {} : null });
        offset += run.text.length;
      }
      paragraph.insert(0, [text]);
      if (block.type === 'listItem') {
        const item = new Y.XmlElement('listItem');
        item.insert(0, [paragraph]);
        listItems.push(item);
        continue;
      }
      flushList();
      if (block.type === 'quote') {
        const quote = new Y.XmlElement('blockquote');
        quote.insert(0, [paragraph]);
        fragment.push([quote]);
      } else {
        fragment.push([paragraph]);
      }
    }
    flushList();
  });
}

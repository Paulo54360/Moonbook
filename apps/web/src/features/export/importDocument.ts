import JSZip from 'jszip';
import * as Y from 'yjs';
import type { Block, Run } from '../../lib/chapterContent';
import { writeBlocks } from '../../lib/chapterContent';
import { addChapter, recordChapterText } from '../../db/chapters';
import { writeChapterUpdate } from '../../db/chapterDoc';
import { plainText } from '../../lib/chapterContent';

export interface ImportedChapter {
  title: string;
  blocks: Block[];
}

/** Un titre de niveau 1 ouvre un nouveau chapitre ; les autres titres restent des intertitres. */
type Piece = { level: 0 | 1 | 2; block: Block };

export const TEXT_EXTENSIONS = /\.(docx|odt|rtf|txt|md|markdown|epub)$/i;

function toChapters(pieces: Piece[], fallbackTitle: string): ImportedChapter[] {
  const chapters: ImportedChapter[] = [];
  let current: ImportedChapter | undefined;
  for (const { level, block } of pieces) {
    const text = block.runs.map((r) => r.text).join('').trim();
    if (level === 1 && text) {
      current = { title: text, blocks: [] };
      chapters.push(current);
      continue;
    }
    if (!current) {
      current = { title: fallbackTitle, blocks: [] };
      chapters.push(current);
    }
    if (block.runs.some((r) => r.text.trim())) current.blocks.push(block);
  }
  return chapters.filter((c) => c.blocks.length > 0 || chapters.length === 1);
}

function paragraph(text: string, type: Block['type'] = 'paragraph'): Block {
  return { type, runs: [{ text }] };
}

/** Markdown courant : titres, gras, italique, listes, citations. */
export function parseMarkdownInline(text: string): Run[] {
  const runs: Run[] = [];
  const pattern = /(\*\*|__)(.+?)\1|(\*|_)(.+?)\3/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) runs.push({ text: text.slice(last, match.index) });
    if (match[2]) runs.push({ text: match[2], bold: true });
    else if (match[4]) runs.push({ text: match[4], italic: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) runs.push({ text: text.slice(last) });
  return runs.map((r) => ({ ...r, text: r.text.replace(/\\([*_`\\])/g, '$1') }));
}

export function parseMarkdown(source: string): Piece[] {
  const pieces: Piece[] = [];
  let buffer: string[] = [];
  const flush = () => {
    const text = buffer.join(' ').trim();
    if (text) pieces.push({ level: 0, block: { type: 'paragraph', runs: parseMarkdownInline(text) } });
    buffer = [];
  };
  for (const raw of source.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trim();
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (!line) flush();
    else if (heading) {
      flush();
      pieces.push({ level: heading[1]!.length <= 2 ? 1 : 2, block: { type: 'heading', runs: parseMarkdownInline(heading[2]!) } });
    } else if (/^([-*+]|\d+\.)\s+/.test(line)) {
      flush();
      pieces.push({ level: 0, block: { type: 'listItem', runs: parseMarkdownInline(line.replace(/^([-*+]|\d+\.)\s+/, '')) } });
    } else if (line.startsWith('>')) {
      flush();
      pieces.push({ level: 0, block: { type: 'quote', runs: parseMarkdownInline(line.replace(/^>\s?/, '')) } });
    } else buffer.push(line);
  }
  flush();
  return pieces;
}

/** Markdown à deux titres de niveau 1 et 2 : le titre du livre (#) est ignoré s'il est seul en tête. */
function markdownChapters(source: string, fallback: string): ImportedChapter[] {
  const pieces = parseMarkdown(source);
  const topLevel = source.match(/^# /gm)?.length ?? 0;
  const secondLevel = source.match(/^## /gm)?.length ?? 0;
  if (topLevel === 1 && secondLevel > 0 && pieces[0]?.block.type === 'heading') pieces.shift();
  return toChapters(pieces, fallback);
}

const CHAPTER_LINE = /^(chapitre|chapter|prologue|épilogue|epilogue|partie|part)\b.{0,60}$/i;

export function parseText(source: string): Piece[] {
  return source
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n/g, ' ').trim())
    .filter(Boolean)
    .map((text) => (CHAPTER_LINE.test(text) ? { level: 1 as const, block: paragraph(text, 'heading') } : { level: 0 as const, block: paragraph(text) }));
}

function xmlRuns(element: Element, inherited: Omit<Run, 'text'> = {}): Run[] {
  const runs: Run[] = [];
  element.childNodes.forEach((node) => {
    if (node.nodeType === 3) {
      if (node.textContent) runs.push({ text: node.textContent, ...inherited });
      return;
    }
    if (node.nodeType !== 1) return;
    const child = node as Element;
    const tag = child.localName.toLowerCase();
    if (tag === 'br') return runs.push({ text: '\n', ...inherited });
    const bold = inherited.bold || tag === 'strong' || tag === 'b';
    const italic = inherited.italic || tag === 'em' || tag === 'i';
    runs.push(...xmlRuns(child, { bold, italic }));
  });
  return runs;
}

export function parseHtml(markup: string): Piece[] {
  const doc = new DOMParser().parseFromString(markup, markup.includes('<?xml') ? 'application/xhtml+xml' : 'text/html');
  const pieces: Piece[] = [];
  doc.querySelectorAll('h1, h2, h3, h4, p, li, blockquote').forEach((element) => {
    const tag = element.localName;
    if (tag === 'p' && element.closest('li, blockquote')) return;
    const runs = xmlRuns(element);
    if (!runs.some((r) => r.text.trim())) return;
    if (tag === 'h1' || tag === 'h2') pieces.push({ level: tag === 'h1' ? 1 : 2, block: { type: 'heading', runs } });
    else if (tag === 'h3' || tag === 'h4') pieces.push({ level: 2, block: { type: 'heading', runs } });
    else if (tag === 'li') pieces.push({ level: 0, block: { type: 'listItem', runs } });
    else if (tag === 'blockquote') pieces.push({ level: 0, block: { type: 'quote', runs } });
    else pieces.push({ level: 0, block: { type: 'paragraph', runs } });
  });
  if (!pieces.some((p) => p.level === 1)) {
    for (const piece of pieces) if (piece.level === 2) piece.level = 1;
  }
  return pieces;
}

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

export async function parseDocx(file: Blob): Promise<Piece[]> {
  const zip = await JSZip.loadAsync(file);
  const xml = await zip.file('word/document.xml')!.async('string');
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const pieces: Piece[] = [];
  for (const p of Array.from(doc.getElementsByTagNameNS(W, 'p'))) {
    const style = p.getElementsByTagNameNS(W, 'pStyle')[0]?.getAttributeNS(W, 'val') ?? '';
    const runs: Run[] = Array.from(p.getElementsByTagNameNS(W, 'r')).map((r) => {
      const props = r.getElementsByTagNameNS(W, 'rPr')[0];
      const flag = (name: string) => {
        const node = props?.getElementsByTagNameNS(W, name)[0];
        return node !== undefined && node.getAttributeNS(W, 'val') !== '0' && node.getAttributeNS(W, 'val') !== 'false';
      };
      const text = Array.from(r.childNodes)
        .map((n) => ((n as Element).localName === 't' ? n.textContent : (n as Element).localName === 'br' ? '\n' : (n as Element).localName === 'tab' ? '\t' : ''))
        .join('');
      return { text, bold: flag('b'), italic: flag('i') };
    });
    if (!runs.some((r) => r.text.trim())) continue;
    const headingLevel = /^(heading|titre|title)\s*(\d)?$/i.exec(style.replace(/[^a-z0-9]/gi, ' ').trim());
    const isList = p.getElementsByTagNameNS(W, 'numPr').length > 0;
    if (headingLevel) {
      const level = headingLevel[1]!.toLowerCase() === 'title' ? 0 : Number(headingLevel[2] ?? 1);
      if (level === 0) continue;
      pieces.push({ level: level === 1 ? 1 : 2, block: { type: 'heading', runs } });
    } else {
      pieces.push({ level: 0, block: { type: isList ? 'listItem' : 'paragraph', runs } });
    }
  }
  return pieces;
}

const TEXT_NS = 'urn:oasis:names:tc:opendocument:xmlns:text:1.0';
const STYLE_NS = 'urn:oasis:names:tc:opendocument:xmlns:style:1.0';
const FO_NS = 'urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0';

export async function parseOdt(file: Blob): Promise<Piece[]> {
  const zip = await JSZip.loadAsync(file);
  const doc = new DOMParser().parseFromString(await zip.file('content.xml')!.async('string'), 'application/xml');
  const styles = new Map<string, Omit<Run, 'text'>>();
  for (const style of Array.from(doc.getElementsByTagNameNS(STYLE_NS, 'style'))) {
    const props = style.getElementsByTagNameNS(STYLE_NS, 'text-properties')[0];
    styles.set(style.getAttributeNS(STYLE_NS, 'name') ?? '', {
      bold: props?.getAttributeNS(FO_NS, 'font-weight') === 'bold',
      italic: props?.getAttributeNS(FO_NS, 'font-style') === 'italic',
    });
  }
  const runsOf = (element: Element, inherited: Omit<Run, 'text'> = {}): Run[] =>
    Array.from(element.childNodes).flatMap((node): Run[] => {
      if (node.nodeType === 3) return node.textContent ? [{ text: node.textContent, ...inherited }] : [];
      const child = node as Element;
      if (child.localName === 'line-break') return [{ text: '\n' }];
      if (child.localName === 's') return [{ text: ' ' }];
      const style = styles.get(child.getAttributeNS(TEXT_NS, 'style-name') ?? '') ?? {};
      return runsOf(child, { bold: inherited.bold || style.bold, italic: inherited.italic || style.italic });
    });
  const pieces: Piece[] = [];
  const body = doc.getElementsByTagNameNS('urn:oasis:names:tc:opendocument:xmlns:office:1.0', 'text')[0];
  body?.querySelectorAll('*').forEach((element) => {
    if (element.namespaceURI !== TEXT_NS) return;
    if (element.localName === 'h') {
      const level = Number(element.getAttributeNS(TEXT_NS, 'outline-level') ?? 1);
      pieces.push({ level: level <= 1 ? 1 : 2, block: { type: 'heading', runs: runsOf(element) } });
    } else if (element.localName === 'p') {
      const inList = element.parentElement?.localName === 'list-item';
      const runs = runsOf(element);
      if (runs.some((r) => r.text.trim())) pieces.push({ level: 0, block: { type: inList ? 'listItem' : 'paragraph', runs } });
    }
  });
  return pieces;
}

/** RTF simple : paragraphes, gras et italique ; le reste de la mise en forme est ignoré. */
export function parseRtf(source: string): Piece[] {
  const pieces: Piece[] = [];
  let runs: Run[] = [];
  const stack: { bold: boolean; italic: boolean; skip: boolean }[] = [];
  let state = { bold: false, italic: false, skip: false };
  const push = (text: string) => {
    if (state.skip || !text) return;
    const last = runs.at(-1);
    if (last && last.bold === state.bold && last.italic === state.italic) last.text += text;
    else runs.push({ text, bold: state.bold, italic: state.italic });
  };
  const endParagraph = () => {
    if (runs.some((r) => r.text.trim())) pieces.push({ level: 0, block: { type: 'paragraph', runs } });
    runs = [];
  };
  const tokens = source.match(/\\'[0-9a-f]{2}|\\u-?\d+\??|\\[a-z]+-?\d* ?|\\[{}\\]|[{}]|[^\\{}]+/gi) ?? [];
  for (const token of tokens) {
    if (token === '{') stack.push({ ...state });
    else if (token === '}') state = stack.pop() ?? state;
    else if (token.startsWith("\\'")) push(new TextDecoder('windows-1252').decode(new Uint8Array([parseInt(token.slice(2), 16)])));
    else if (/^\\u-?\d+/.test(token)) {
      const code = Number(/-?\d+/.exec(token)![0]);
      push(String.fromCharCode(code < 0 ? code + 65536 : code));
    } else if (/^\\[{}\\]$/.test(token)) push(token.slice(1));
    else if (token.startsWith('\\')) {
      const word = /^\\([a-z]+)(-?\d*)/i.exec(token)!;
      const [, name, arg] = word;
      if (name === 'par' || name === 'line') endParagraph();
      else if (name === 'b') state.bold = arg !== '0';
      else if (name === 'i') state.italic = arg !== '0';
      else if (name === 'plain') state = { ...state, bold: false, italic: false };
      else if (['fonttbl', 'colortbl', 'stylesheet', 'info', 'pict', 'header', 'footer', 'generator'].includes(name!)) state.skip = true;
      else if (name === 'tab') push('\t');
    } else push(token.replace(/[\r\n]/g, ''));
  }
  endParagraph();
  return pieces.map((piece) => {
    const text = piece.block.runs.map((r) => r.text).join('').trim();
    return CHAPTER_LINE.test(text) ? { level: 1 as const, block: { ...piece.block, type: 'heading' as const } } : piece;
  });
}

export async function parseEpub(file: Blob): Promise<Piece[]> {
  const zip = await JSZip.loadAsync(file);
  const container = new DOMParser().parseFromString(await zip.file('META-INF/container.xml')!.async('string'), 'application/xml');
  const opfPath = container.getElementsByTagName('rootfile')[0]!.getAttribute('full-path')!;
  const base = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
  const opf = new DOMParser().parseFromString(await zip.file(opfPath)!.async('string'), 'application/xml');
  const manifest = new Map(Array.from(opf.getElementsByTagName('item')).map((item) => [item.getAttribute('id'), item]));
  const pieces: Piece[] = [];
  for (const ref of Array.from(opf.getElementsByTagName('itemref'))) {
    const item = manifest.get(ref.getAttribute('idref'));
    if (!item || item.getAttribute('properties')?.includes('nav')) continue;
    const entry = zip.file(base + decodeURIComponent(item.getAttribute('href') ?? ''));
    if (!entry) continue;
    const filePieces = parseHtml(await entry.async('string'));
    if (filePieces.length && !filePieces.some((p) => p.level === 1) && filePieces[0]) filePieces[0].level = filePieces[0].block.type === 'heading' ? 1 : 0;
    pieces.push(...filePieces);
  }
  return pieces;
}

export async function parseDocument(file: File): Promise<ImportedChapter[]> {
  const name = file.name.toLowerCase();
  const fallback = file.name.replace(/\.[^.]+$/, '');
  if (name.endsWith('.md') || name.endsWith('.markdown')) return markdownChapters(await file.text(), fallback);
  if (name.endsWith('.txt')) return toChapters(parseText(await file.text()), fallback);
  if (name.endsWith('.docx')) return toChapters(await parseDocx(file), fallback);
  if (name.endsWith('.odt')) return toChapters(await parseOdt(file), fallback);
  if (name.endsWith('.rtf')) return toChapters(parseRtf(await file.text()), fallback);
  if (name.endsWith('.epub')) return toChapters(await parseEpub(file), fallback);
  throw new Error('unsupported');
}

/** Crée les chapitres importés à la suite du livre, sur l'appareil. */
export async function importChapters(bookId: string, chapters: ImportedChapter[]): Promise<number> {
  for (const imported of chapters) {
    const chapter = await addChapter(bookId, imported.title);
    const doc = new Y.Doc();
    writeBlocks(doc, imported.blocks);
    await writeChapterUpdate(chapter.id, Y.encodeStateAsUpdate(doc));
    await recordChapterText(chapter.id, plainText(imported.blocks));
    doc.destroy();
  }
  return chapters.length;
}

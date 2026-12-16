import JSZip from 'jszip';
import { AlignmentType, Document, HeadingLevel, Packer, PageBreak, Paragraph, TextRun } from 'docx';
import type { Block, Run } from '../../lib/chapterContent';
import type { BookContent } from './bookData';

function markdownRun(run: Run): string {
  if (!run.text.trim()) return run.text;
  let text = run.text.replace(/([*_`\\])/g, '\\$1');
  if (run.italic) text = `*${text}*`;
  if (run.bold) text = `**${text}**`;
  return text;
}

export function blocksToMarkdown(blocks: Block[]): string {
  return blocks
    .map((block) => {
      const text = block.runs.map(markdownRun).join('');
      if (block.type === 'heading') return `### ${text}`;
      if (block.type === 'listItem') return `- ${text}`;
      if (block.type === 'quote') return `> ${text}`;
      return text;
    })
    .join('\n\n');
}

export function bookToMarkdown(content: BookContent): string {
  const parts = [`# ${content.book.title}`];
  for (const { chapter, blocks } of content.chapters) {
    parts.push(`## ${chapter.title}`, blocksToMarkdown(blocks));
  }
  return `${parts.filter(Boolean).join('\n\n')}\n`;
}

function docxRuns(block: Block): TextRun[] {
  return block.runs.map((run) => new TextRun({ text: run.text, bold: run.bold, italics: run.italic }));
}

export async function bookToDocx(content: BookContent): Promise<Blob> {
  const children: Paragraph[] = [new Paragraph({ text: content.book.title, heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER })];
  for (const { chapter, blocks } of content.chapters) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(new Paragraph({ text: chapter.title, heading: HeadingLevel.HEADING_1 }));
    for (const block of blocks) {
      if (block.type === 'heading') children.push(new Paragraph({ children: docxRuns(block), heading: HeadingLevel.HEADING_2 }));
      else if (block.type === 'listItem') children.push(new Paragraph({ children: docxRuns(block), bullet: { level: 0 } }));
      else if (block.type === 'quote') children.push(new Paragraph({ children: docxRuns(block), indent: { left: 720 } }));
      else children.push(new Paragraph({ children: docxRuns(block) }));
    }
  }
  const document = new Document({ creator: 'Moonbook', title: content.book.title, sections: [{ children }] });
  return Packer.toBlob(document);
}

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function xhtmlRuns(block: Block): string {
  return block.runs
    .map((run) => {
      let text = escapeXml(run.text).replace(/\n/g, '<br/>');
      if (run.italic) text = `<em>${text}</em>`;
      if (run.bold) text = `<strong>${text}</strong>`;
      return text;
    })
    .join('');
}

export function blocksToXhtml(blocks: Block[]): string {
  const out: string[] = [];
  let inList = false;
  for (const block of blocks) {
    if (block.type === 'listItem' && !inList) {
      out.push('<ul>');
      inList = true;
    }
    if (block.type !== 'listItem' && inList) {
      out.push('</ul>');
      inList = false;
    }
    if (block.type === 'heading') out.push(`<h2>${xhtmlRuns(block)}</h2>`);
    else if (block.type === 'listItem') out.push(`<li>${xhtmlRuns(block)}</li>`);
    else if (block.type === 'quote') out.push(`<blockquote><p>${xhtmlRuns(block)}</p></blockquote>`);
    else out.push(`<p>${xhtmlRuns(block)}</p>`);
  }
  if (inList) out.push('</ul>');
  return out.join('\n');
}

function xhtmlPage(title: string, body: string, lang: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${lang}" lang="${lang}">
<head><meta charset="UTF-8"/><title>${escapeXml(title)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body>
${body}
</body>
</html>`;
}

const EPUB_CSS = 'body{font-family:serif;line-height:1.6;margin:5%}h1{text-align:center;margin:2em 0}h2{margin-top:1.5em}p{margin:0;text-indent:1.5em}h1+p,h2+p{text-indent:0}blockquote{margin:1em 2em;font-style:italic}';

/** EPUB 3 valide, avec table des matières EPUB 2 pour les anciennes liseuses. */
export async function bookToEpub(content: BookContent, lang: string): Promise<Blob> {
  const { book } = content;
  const zip = new JSZip();
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
  zip.file(
    'META-INF/container.xml',
    '<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
  );
  const chapters = content.chapters.map((c, i) => ({ id: `chapter-${i + 1}`, file: `chapter-${i + 1}.xhtml`, title: c.chapter.title, blocks: c.blocks }));
  zip.file('OEBPS/style.css', EPUB_CSS);
  zip.file('OEBPS/title.xhtml', xhtmlPage(book.title, `<h1>${escapeXml(book.title)}</h1>`, lang));
  for (const chapter of chapters) {
    zip.file(`OEBPS/${chapter.file}`, xhtmlPage(chapter.title, `<h1>${escapeXml(chapter.title)}</h1>\n${blocksToXhtml(chapter.blocks)}`, lang));
  }
  const navItems = chapters.map((c) => `<li><a href="${c.file}">${escapeXml(c.title)}</a></li>`).join('');
  zip.file('OEBPS/nav.xhtml', xhtmlPage(book.title, `<nav epub:type="toc" id="toc"><h1>${escapeXml(book.title)}</h1><ol>${navItems}</ol></nav>`, lang));
  const ncxPoints = chapters
    .map((c, i) => `<navPoint id="np-${i + 1}" playOrder="${i + 1}"><navLabel><text>${escapeXml(c.title)}</text></navLabel><content src="${c.file}"/></navPoint>`)
    .join('');
  zip.file(
    'OEBPS/toc.ncx',
    `<?xml version="1.0" encoding="UTF-8"?><ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><head><meta name="dtb:uid" content="urn:uuid:${book.id}"/></head><docTitle><text>${escapeXml(book.title)}</text></docTitle><navMap>${ncxPoints}</navMap></ncx>`,
  );
  const manifest = [
    '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
    '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>',
    '<item id="css" href="style.css" media-type="text/css"/>',
    '<item id="title" href="title.xhtml" media-type="application/xhtml+xml"/>',
    ...chapters.map((c) => `<item id="${c.id}" href="${c.file}" media-type="application/xhtml+xml"/>`),
  ].join('');
  const spine = ['<itemref idref="title"/>', ...chapters.map((c) => `<itemref idref="${c.id}"/>`)].join('');
  const modified = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  zip.file(
    'OEBPS/content.opf',
    `<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="${lang}"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">urn:uuid:${book.id}</dc:identifier><dc:title>${escapeXml(book.title)}</dc:title><dc:language>${lang}</dc:language><meta property="dcterms:modified">${modified}</meta></metadata><manifest>${manifest}</manifest><spine toc="ncx">${spine}</spine></package>`,
  );
  return zip.generateAsync({ type: 'blob', mimeType: 'application/epub+zip' });
}

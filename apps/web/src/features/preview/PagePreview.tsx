import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { PageStyle } from '@moonbook/shared';
import type { Block } from '../../lib/chapterContent';
import { Blocks } from './Blocks';
import { fontStack, pageBox } from './pageFormats';

const SPACING = 24;

/** Pages réelles du livre : chaque colonne CSS est une page (AD-10). */
export function PagePreview({ title, blocks, page, zoom = 0.5 }: { title: string; blocks: Block[]; page: PageStyle; zoom?: number }) {
  const { t } = useTranslation();
  const flow = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);
  const box = pageBox(page);
  const contentWidth = box.width - 2 * box.margin;
  const period = box.width + SPACING;

  useLayoutEffect(() => {
    const element = flow.current;
    if (!element) return;
    const measure = () => {
      const previous = element.style.width;
      element.style.width = `${box.width}px`;
      const count = Math.max(1, Math.round((element.scrollWidth + SPACING) / period));
      element.style.width = previous;
      setPages(count);
    };
    measure();
    void document.fonts?.ready.then(measure);
  }, [blocks, page, box.width, period]);

  return (
    <figure className="preview" aria-label={t('preview.label')}>
      <div className="preview__strip" style={{ zoom }}>
        <div
          ref={flow}
          className="preview__flow book-typography"
          style={{
            width: pages * period - SPACING,
            height: box.height,
            padding: box.margin,
            columnWidth: contentWidth,
            columnGap: 2 * box.margin + SPACING,
            fontFamily: fontStack(page.font),
            fontSize: `${page.fontSizePt}pt`,
            backgroundSize: `${period}px 100%`,
          }}
        >
          <h2 className="book-chapter-title">{title}</h2>
          {blocks.length ? <Blocks blocks={blocks} /> : <p className="book-empty">{t('preview.emptyChapter')}</p>}
        </div>
      </div>
      <figcaption className="status-line">{t('preview.page', { n: pages })}</figcaption>
    </figure>
  );
}

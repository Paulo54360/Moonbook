import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Blocks } from '../preview/Blocks';
import { FORMATS, fontStack } from '../preview/pageFormats';
import { loadBookContent, type BookContent } from './bookData';
import { registerBookFonts } from './assets';

/** Version imprimable du livre : le PDF reprend police, format et marges de l'aperçu (FR7, AD-10). */
export default function PrintPage() {
  const { t } = useTranslation();
  const { bookId = '' } = useParams();
  const [content, setContent] = useState<BookContent | null>(null);

  useEffect(() => {
    void (async () => {
      await registerBookFonts(bookId);
      setContent(await loadBookContent(bookId));
    })();
  }, [bookId]);

  useEffect(() => {
    if (!content) return;
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      window.print();
    });
    return () => {
      cancelled = true;
    };
  }, [content]);

  if (!content) return <p className="muted page">{t('common.loading')}</p>;
  const { book } = content;
  const format = FORMATS[book.page.format];

  return (
    <div className="print book-typography" style={{ fontFamily: fontStack(book.page.font), fontSize: `${book.page.fontSizePt}pt` }}>
      <style>{`@page { size: ${format.widthMm}mm ${format.heightMm}mm; margin: ${book.page.marginMm}mm; }`}</style>
      <section className="print__title">
        <h1>{book.title}</h1>
      </section>
      {content.chapters.map(({ chapter, blocks }) => (
        <section key={chapter.id} className="print__chapter">
          <h2 className="book-chapter-title">{chapter.title}</h2>
          <Blocks blocks={blocks} />
        </section>
      ))}
    </div>
  );
}

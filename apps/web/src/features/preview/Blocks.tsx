import type { Block } from '../../lib/chapterContent';

function Runs({ block }: { block: Block }) {
  return (
    <>
      {block.runs.map((run, i) => {
        let node: React.ReactNode = run.text;
        if (run.italic) node = <em>{node}</em>;
        if (run.bold) node = <strong>{node}</strong>;
        return <span key={i}>{node}</span>;
      })}
    </>
  );
}

/** Rendu typographique d'un chapitre, partagé par l'aperçu et l'impression PDF. */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        if (block.type === 'heading') return <h3 key={i}><Runs block={block} /></h3>;
        if (block.type === 'quote') return <blockquote key={i}><Runs block={block} /></blockquote>;
        if (block.type === 'listItem') return <p key={i} className="book-li"><Runs block={block} /></p>;
        return <p key={i}><Runs block={block} /></p>;
      })}
    </>
  );
}

import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { db } from '../../db/db';
import { prefs } from '../../lib/prefs';

/** Premier lancement : accueil guidé. Sinon : reprise du dernier livre (ou note rapide si demandé). */
export function StartupRedirect() {
  const [target, setTarget] = useState<string | null>(null);
  const [params] = useSearchParams();
  const askedNote = params.get('note') === '1';

  useEffect(() => {
    void (async () => {
      const count = await db.books.count();
      if (count === 0) return setTarget('/welcome');
      const last = prefs.lastBook();
      const book = last ? await db.books.get(last) : undefined;
      const fallback = book ?? (await db.books.orderBy('updatedAt').last());
      if (!fallback) return setTarget('/library');
      if (!book && !askedNote) return setTarget('/library');
      setTarget(askedNote || prefs.quickOpen() ? `/book/${fallback.id}/home?note=1` : `/book/${fallback.id}/home`);
    })();
  }, [askedNote]);

  return target ? <Navigate to={target} replace /> : null;
}

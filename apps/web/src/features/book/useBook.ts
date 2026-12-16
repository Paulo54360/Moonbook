import { useLiveQuery } from 'dexie-react-hooks';
import { useParams } from 'react-router-dom';
import { db } from '../../db/db';

export function useBookId(): string {
  const { bookId } = useParams();
  return bookId ?? '';
}

export function useBook() {
  const bookId = useBookId();
  return useLiveQuery(() => db.books.get(bookId), [bookId]);
}

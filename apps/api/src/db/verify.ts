import { loadConfig } from '../config.ts';
import { createPool } from './pool.ts';

/** Vérification après restauration : le schéma est là et contient des données. */
const pool = createPool(loadConfig({ OIDC_ISSUER: 'https://unused.invalid', OIDC_AUDIENCE: 'verify', ...process.env }));
try {
  const counts = await pool.query<{ users: number; books: number; records: number }>(
    'SELECT (SELECT count(*) FROM users)::int AS users, (SELECT count(*) FROM books)::int AS books, (SELECT count(*) FROM records)::int AS records',
  );
  const row = counts.rows[0]!;
  console.info(`Restauration : ${row.users} comptes, ${row.books} livres, ${row.records} enregistrements`);
  if (row.books === 0 && process.env.EXPECT_DATA === 'true') process.exitCode = 1;
} catch (error) {
  console.error(`Base restaurée illisible : ${(error as Error).message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}

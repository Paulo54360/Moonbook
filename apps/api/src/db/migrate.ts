import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type pg from 'pg';
import { loadConfig } from '../config.ts';
import { createPool } from './pool.ts';

const DIR = join(import.meta.dirname, '..', '..', 'migrations');

function migrations(direction: 'up' | 'down'): { name: string; sql: string }[] {
  return readdirSync(DIR)
    .filter((file) => file.endsWith(`.${direction}.sql`))
    .sort()
    .map((file) => ({ name: file.replace(`.${direction}.sql`, ''), sql: readFileSync(join(DIR, file), 'utf8') }));
}

/** Applique les migrations manquantes, chacune dans une transaction, sous verrou consultatif. */
export async function migrateUp(pool: pg.Pool): Promise<string[]> {
  const client = await pool.connect();
  try {
    await client.query('SELECT pg_advisory_lock(424242)');
    await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
    const applied = new Set((await client.query<{ name: string }>('SELECT name FROM schema_migrations')).rows.map((r) => r.name));
    const done: string[] = [];
    for (const migration of migrations('up').filter((m) => !applied.has(m.name))) {
      await client.query('BEGIN');
      try {
        await client.query(migration.sql);
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [migration.name]);
        await client.query('COMMIT');
        done.push(migration.name);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
    }
    return done;
  } finally {
    await client.query('SELECT pg_advisory_unlock(424242)');
    client.release();
  }
}

/** Annule la dernière migration appliquée. */
export async function migrateDown(pool: pg.Pool): Promise<string | undefined> {
  const last = (await pool.query<{ name: string }>('SELECT name FROM schema_migrations ORDER BY name DESC LIMIT 1')).rows[0];
  const migration = last && migrations('down').find((m) => m.name === last.name);
  if (!migration) return undefined;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(migration.sql);
    await client.query('DELETE FROM schema_migrations WHERE name = $1', [migration.name]);
    await client.query('COMMIT');
    return migration.name;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/** En Azure : le rôle Postgres de l'identité managée de l'app est créé puis limité aux données (pas de DDL). */
export async function grantAppRole(pool: pg.Pool, role: string): Promise<void> {
  const exists = await pool.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [role]);
  if (!exists.rowCount) await pool.query('SELECT * FROM pgaadauth_create_principal($1, false, false)', [role]);
  const quoted = `"${role.replace(/"/g, '""')}"`;
  await pool.query(`GRANT USAGE ON SCHEMA public TO ${quoted}`);
  await pool.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${quoted}`);
  await pool.query(`GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO ${quoted}`);
  await pool.query(`REVOKE ALL ON schema_migrations FROM ${quoted}`);
}

if (import.meta.main) {
  const pool = createPool(loadConfig({ OIDC_ISSUER: 'https://unused.invalid', OIDC_AUDIENCE: 'migrate', ...process.env }));
  const appRole = process.env.PG_APP_ROLE;
  const run =
    process.argv[2] === 'down'
      ? migrateDown(pool).then((name) => [name ?? 'rien'])
      : migrateUp(pool).then(async (names) => {
          if (appRole) await grantAppRole(pool, appRole);
          return names;
        });
  run
    .then((names) => console.info(`Migrations : ${names.join(', ') || 'à jour'}`))
    .catch((error: Error) => {
      console.error(`Migration en échec : ${error.message}`);
      process.exitCode = 1;
    })
    .finally(() => void pool.end());
}

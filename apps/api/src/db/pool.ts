import pg from 'pg';
import { DefaultAzureCredential } from '@azure/identity';
import type { Config } from '../config.ts';

const ENTRA_SCOPE = 'https://ossrdbms-aad.database.windows.net/.default';

/** Pool Postgres ; en Azure, le mot de passe est un jeton d'identité managée renouvelé à chaque connexion. */
export function createPool(config: Config): pg.Pool {
  if (config.PG_ENTRA_AUTH === 'true') {
    const credential = new DefaultAzureCredential();
    return new pg.Pool({
      host: config.PGHOST,
      database: config.PGDATABASE,
      user: config.PGUSER,
      ssl: { rejectUnauthorized: true },
      max: 10,
      password: async () => (await credential.getToken(ENTRA_SCOPE)).token,
    });
  }
  return new pg.Pool({ connectionString: config.DATABASE_URL, max: 10 });
}

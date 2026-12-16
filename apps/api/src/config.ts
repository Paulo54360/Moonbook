import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(8080),
  DATABASE_URL: z.string().optional(),
  PGHOST: z.string().optional(),
  PGDATABASE: z.string().default('moonbook'),
  PGUSER: z.string().optional(),
  /** Connexion à Postgres par identité managée (Entra) plutôt que par mot de passe (AD-13). */
  PG_ENTRA_AUTH: z.enum(['true', 'false']).default('false'),
  OIDC_ISSUER: z.string().url(),
  OIDC_AUDIENCE: z.string().min(1),
  OIDC_JWKS_URL: z.string().url().optional(),
  CORS_ORIGINS: z.string().default('http://localhost:5173'),
  STORAGE_ACCOUNT_URL: z.string().url().optional(),
  STORAGE_CONNECTION_STRING: z.string().optional(),
  STORAGE_CONTAINER: z.string().default('assets'),
  APPLICATIONINSIGHTS_CONNECTION_STRING: z.string().optional(),
  GRAPH_DELETE_USERS: z.enum(['true', 'false']).default('false'),
});

export type Config = z.infer<typeof schema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(`Configuration invalide : ${missing}`);
  }
  return parsed.data;
}

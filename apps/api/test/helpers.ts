import { exportJWK, generateKeyPair, SignJWT, createLocalJWKSet, type JWK } from 'jose';
import pg from 'pg';
import { createVerifier } from '../src/auth/verify.ts';
import { migrateUp } from '../src/db/migrate.ts';

export const ISSUER = 'https://login.test/v2.0';
export const AUDIENCE = 'moonbook-test';

export async function testKeys() {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const jwk: JWK = { ...(await exportJWK(publicKey)), kid: 'test', alg: 'RS256' };
  const verify = createVerifier({ OIDC_ISSUER: ISSUER, OIDC_AUDIENCE: AUDIENCE, OIDC_JWKS_URL: undefined }, createLocalJWKSet({ keys: [jwk] }));
  const sign = (userId: string, email = `${userId}@test.dev`, options: { audience?: string; expiresIn?: string } = {}) =>
    new SignJWT({ email })
      .setProtectedHeader({ alg: 'RS256', kid: 'test' })
      .setSubject(userId)
      .setIssuer(ISSUER)
      .setAudience(options.audience ?? AUDIENCE)
      .setIssuedAt()
      .setExpirationTime(options.expiresIn ?? '5m')
      .sign(privateKey);
  return { verify, sign };
}

export const DATABASE_URL = process.env.TEST_DATABASE_URL;

/** Base de test vierge : schéma recréé puis migrations appliquées. */
export async function freshDatabase(): Promise<pg.Pool> {
  const pool = new pg.Pool({ connectionString: DATABASE_URL });
  await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await migrateUp(pool);
  return pool;
}

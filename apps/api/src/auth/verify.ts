import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';
import type { Config } from '../config.ts';

export interface Identity {
  userId: string;
  email: string;
  name?: string;
}

export class AuthError extends Error {}

export type TokenVerifier = (token: string) => Promise<Identity>;

/** Vérifie signature, émetteur, audience et expiration d'un jeton Entra External ID (AD-8). */
export function createVerifier(config: Pick<Config, 'OIDC_ISSUER' | 'OIDC_AUDIENCE' | 'OIDC_JWKS_URL'>, keys?: JWTVerifyGetKey): TokenVerifier {
  const jwks = keys ?? createRemoteJWKSet(new URL(config.OIDC_JWKS_URL ?? `${config.OIDC_ISSUER.replace(/\/$/, '')}/discovery/v2.0/keys`));
  return async (token) => {
    try {
      const { payload } = await jwtVerify(token, jwks, { issuer: config.OIDC_ISSUER, audience: config.OIDC_AUDIENCE, clockTolerance: 30 });
      const userId = (payload.oid as string | undefined) ?? payload.sub;
      const email = (payload.email as string | undefined) ?? (payload.preferred_username as string | undefined) ?? '';
      if (!userId) throw new AuthError('sans sujet');
      const name = typeof payload.name === 'string' ? payload.name.slice(0, 80) : undefined;
      return { userId, email, name };
    } catch {
      throw new AuthError('jeton refusé');
    }
  };
}

export function bearer(header: string | undefined): string | undefined {
  const match = /^Bearer\s+(.+)$/i.exec(header ?? '');
  return match?.[1];
}

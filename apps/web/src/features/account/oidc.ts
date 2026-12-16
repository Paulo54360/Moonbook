import { getSession, setSession, type Session } from './session';

/** Connexion OAuth 2.0 / OIDC avec PKCE auprès d'Entra External ID (AD-8). Aucun mot de passe ne transite par Moonbook. */
interface Discovery {
  authorization_endpoint: string;
  token_endpoint: string;
  end_session_endpoint?: string;
}

interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  id_token?: string;
  expires_in: number;
}

const PENDING = 'moonbook.oidc.pending';
const REFRESH_MARGIN_MS = 60_000;
let discovery: Promise<Discovery> | undefined;
let refreshing: Promise<Session | null> | undefined;

export function authConfigured(): boolean {
  return Boolean(import.meta.env.VITE_AUTH_AUTHORITY && import.meta.env.VITE_AUTH_CLIENT_ID);
}

function authority(): string {
  return String(import.meta.env.VITE_AUTH_AUTHORITY).replace(/\/$/, '');
}

function redirectUri(): string {
  return `${window.location.origin}/auth/callback`;
}

function scopes(): string {
  return ['openid', 'profile', 'email', 'offline_access', import.meta.env.VITE_AUTH_SCOPE].filter(Boolean).join(' ');
}

function discover(): Promise<Discovery> {
  discovery ??= fetch(`${authority()}/.well-known/openid-configuration`).then((r) => {
    if (!r.ok) throw new Error('discovery');
    return r.json() as Promise<Discovery>;
  });
  return discovery;
}

function base64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomString(): string {
  return base64Url(crypto.getRandomValues(new Uint8Array(32)));
}

async function challengeOf(verifier: string): Promise<string> {
  return base64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
}

export async function signIn(returnTo = window.location.pathname): Promise<void> {
  const config = await discover();
  const verifier = randomString();
  const state = randomString();
  sessionStorage.setItem(PENDING, JSON.stringify({ verifier, state, returnTo }));
  const params = new URLSearchParams({
    client_id: String(import.meta.env.VITE_AUTH_CLIENT_ID),
    response_type: 'code',
    redirect_uri: redirectUri(),
    scope: scopes(),
    state,
    code_challenge: await challengeOf(verifier),
    code_challenge_method: 'S256',
  });
  window.location.assign(`${config.authorization_endpoint}?${params}`);
}

function claimsOf(idToken: string | undefined): Record<string, unknown> {
  try {
    const payload = idToken?.split('.')[1] ?? '';
    const binary = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)))) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function sessionFrom(tokens: TokenResponse, previous?: Session | null): Session {
  const claims = claimsOf(tokens.id_token);
  return {
    userId: String(claims.oid ?? claims.sub ?? previous?.userId ?? ''),
    email: String(claims.email ?? claims.preferred_username ?? previous?.email ?? ''),
    name: String(claims.name ?? previous?.name ?? ''),
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token ?? previous?.refreshToken,
    expiresAt: Date.now() + tokens.expires_in * 1000,
  };
}

async function tokenRequest(body: Record<string, string>): Promise<TokenResponse> {
  const config = await discover();
  const response = await fetch(config.token_endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: String(import.meta.env.VITE_AUTH_CLIENT_ID), ...body }),
  });
  if (!response.ok) throw new Error('token');
  return response.json() as Promise<TokenResponse>;
}

/** Termine la connexion au retour du fournisseur ; renvoie la page d'origine. */
export async function completeSignIn(search: string): Promise<string> {
  const params = new URLSearchParams(search);
  const pending = JSON.parse(sessionStorage.getItem(PENDING) ?? 'null') as { verifier: string; state: string; returnTo: string } | null;
  sessionStorage.removeItem(PENDING);
  const code = params.get('code');
  if (!pending || !code || params.get('state') !== pending.state) throw new Error('state');
  const tokens = await tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: redirectUri(), code_verifier: pending.verifier });
  setSession(sessionFrom(tokens));
  return pending.returnTo;
}

/** Jeton valide, renouvelé si besoin. Hors ligne ou refusé : null, et l'écriture locale continue (Story 7.3). */
export async function validSession(): Promise<Session | null> {
  const session = getSession();
  if (!session) return null;
  if (session.expiresAt - REFRESH_MARGIN_MS > Date.now()) return session;
  if (!session.refreshToken || !navigator.onLine) return null;
  refreshing ??= tokenRequest({ grant_type: 'refresh_token', refresh_token: session.refreshToken, scope: scopes() })
    .then((tokens) => {
      const next = sessionFrom(tokens, session);
      setSession(next);
      return next;
    })
    .catch(() => null)
    .finally(() => {
      refreshing = undefined;
    });
  return refreshing;
}

export function signOut(): void {
  setSession(null);
}

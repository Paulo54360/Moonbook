import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import type pg from 'pg';
import { z } from 'zod';
import type { SyncChange } from '@moonbook/shared';
import { AuthError, bearer, type Identity, type TokenVerifier } from '../auth/verify.ts';
import { ForbiddenError, requireBookRole } from '../db/access.ts';
import { MAX_CHANGES, syncBook, validChange } from '../db/sync.ts';
import { deleteAccount, deleteIdentity } from '../db/account.ts';
import type { AssetStore } from '../storage/blobs.ts';
import { registerSharing } from './sharing.ts';
import { registerBilling, registerBillingWebhooks } from '../billing/routes.ts';
import { SubscriptionRequiredError } from '../billing/service.ts';

export interface AppDeps {
  pool: pg.Pool;
  verify: TokenVerifier;
  assets?: AssetStore;
  corsOrigins: string[];
  deleteIdentities?: boolean;
  webhookSecret?: string;
  logger?: boolean;
}

declare module 'fastify' {
  interface FastifyRequest {
    identity: Identity;
  }
}

const ID = z.string().regex(/^[\w-]{1,64}$/);
const syncBody = z.object({ since: z.number().int().nonnegative(), changes: z.array(z.any()).max(MAX_CHANGES) });

/** API sans état : synchro, liens d'assets, compte. Aucun texte d'auteur dans les journaux (AD-6). */
export async function buildApp(deps: AppDeps): Promise<FastifyInstance> {
  const app = Fastify({
    bodyLimit: 5 * 1024 * 1024,
    logger: deps.logger === false ? false : { level: 'info', redact: ['req.headers.authorization', 'req.headers.cookie'] },
    trustProxy: true,
  });
  await app.register(helmet);
  await app.register(cors, { origin: deps.corsOrigins, methods: ['GET', 'POST', 'PATCH', 'DELETE'], allowedHeaders: ['authorization', 'content-type'], maxAge: 600 });
  await app.register(rateLimit, { max: 300, timeWindow: '1 minute', keyGenerator: (req) => bearer(req.headers.authorization)?.slice(-16) ?? req.ip });

  app.decorateRequest('identity', undefined as unknown as Identity);
  app.setErrorHandler((error, _req, reply) => {
    if (error instanceof AuthError) return reply.code(401).send({ error: 'unauthorized' });
    if (error instanceof ForbiddenError) return reply.code(403).send({ error: 'forbidden' });
    if (error instanceof SubscriptionRequiredError) return reply.code(402).send({ error: 'subscription_required' });
    if (error instanceof z.ZodError) return reply.code(400).send({ error: 'invalid' });
    const status = (error as { statusCode?: number }).statusCode;
    if (status && status < 500) return reply.code(status).send({ error: 'invalid' });
    app.log.error({ err: { message: (error as Error).message, name: (error as Error).name } }, 'erreur serveur');
    return reply.code(500).send({ error: 'server' });
  });

  async function authenticate(request: FastifyRequest) {
    const token = bearer(request.headers.authorization);
    if (!token) throw new AuthError('absent');
    request.identity = await deps.verify(token);
  }

  app.get('/health', async () => {
    await deps.pool.query('SELECT 1');
    return { status: 'ok' };
  });

  registerBillingWebhooks(app, deps.pool, deps.webhookSecret);

  app.register(async (secured) => {
    secured.addHook('onRequest', authenticate);

    secured.get('/me', async (request) => ({ userId: request.identity.userId, email: request.identity.email }));

    secured.get('/books', async (request) => {
      const rows = await deps.pool.query<{ book_id: string; role: string }>('SELECT book_id, role FROM book_members WHERE user_id = $1', [request.identity.userId]);
      return rows.rows.map((row) => ({ id: row.book_id, role: row.role }));
    });

    secured.post('/books/:bookId/sync', async (request) => {
      const bookId = ID.parse((request.params as { bookId: string }).bookId);
      const body = syncBody.parse(request.body);
      const changes = body.changes as SyncChange[];
      if (!changes.every((c) => validChange(c) && (c.table !== 'books' || c.id === bookId))) throw new z.ZodError([]);
      const role = await requireBookRole(deps.pool, bookId, request.identity, 'reader', changes.length > 0);
      if (changes.length && role === 'reader') throw new ForbiddenError(bookId);
      if (role !== 'owner' && changes.some((c) => c.table === 'books' && '_deleted' in c.clocks)) throw new ForbiddenError(bookId);
      return syncBook(deps.pool, bookId, body.since, changes, role);
    });

    secured.post('/books/:bookId/assets/:assetId/upload', async (request, reply) => {
      const { bookId, assetId } = z.object({ bookId: ID, assetId: ID }).parse(request.params);
      await requireBookRole(deps.pool, bookId, request.identity, 'editor', true);
      if (!deps.assets) return reply.code(503).send({ error: 'storage' });
      return { url: await deps.assets.uploadUrl(bookId, assetId) };
    });

    secured.get('/books/:bookId/assets/:assetId', async (request, reply) => {
      const { bookId, assetId } = z.object({ bookId: ID, assetId: ID }).parse(request.params);
      await requireBookRole(deps.pool, bookId, request.identity, 'reader');
      if (!deps.assets) return reply.code(503).send({ error: 'storage' });
      return { url: await deps.assets.downloadUrl(bookId, assetId) };
    });

    registerSharing(secured, deps.pool);
    registerBilling(secured, deps.pool, { webhookSecret: deps.webhookSecret });

    secured.delete('/me', async (request, reply) => {
      const { confirmEmail } = z.object({ confirmEmail: z.string() }).parse(request.body);
      if (confirmEmail.trim().toLowerCase() !== request.identity.email.toLowerCase()) return reply.code(400).send({ error: 'confirm' });
      await deleteAccount(deps.pool, deps.assets, request.identity.userId);
      if (deps.deleteIdentities) void deleteIdentity(deps.pool, request.identity.userId).catch(() => app.log.warn('suppression d’identité reportée'));
      return reply.code(204).send();
    });
  });

  return app;
}

import type { FastifyInstance } from 'fastify';
import type pg from 'pg';
import { z } from 'zod';
import { chapterDocumentName } from '@moonbook/shared';
import { requireBookRole } from '../db/access.ts';
import { acceptInvitation, cancelInvitation, createInvitation, listInvitations, listMembers, removeMember, setMemberRole } from '../db/members.ts';
import { listVersions, readVersion } from '../db/versions.ts';

const ID = z.string().regex(/^[\w-]{1,64}$/);
const bookParams = z.object({ bookId: ID });
const SHARED_ROLE = z.enum(['reader', 'editor']);

/** Epic 8 : invitations, membres, historique. Chaque route revérifie le rôle côté serveur. */
export function registerSharing(app: FastifyInstance, pool: pg.Pool): void {
  app.post('/books/:bookId/invitations', async (request) => {
    const { bookId } = bookParams.parse(request.params);
    const body = z.object({ role: SHARED_ROLE, email: z.string().email().max(254).optional() }).parse(request.body);
    await requireBookRole(pool, bookId, request.identity, 'owner');
    return createInvitation(pool, bookId, request.identity.userId, body.role, body.email);
  });

  app.get('/books/:bookId/invitations', async (request) => {
    const { bookId } = bookParams.parse(request.params);
    await requireBookRole(pool, bookId, request.identity, 'owner');
    return listInvitations(pool, bookId);
  });

  app.delete('/books/:bookId/invitations/:invitationId', async (request, reply) => {
    const { bookId, invitationId } = z.object({ bookId: ID, invitationId: z.uuid() }).parse(request.params);
    await requireBookRole(pool, bookId, request.identity, 'owner');
    return reply.code((await cancelInvitation(pool, bookId, invitationId)) ? 204 : 404).send();
  });

  app.post('/invitations/accept', async (request, reply) => {
    const { token } = z.object({ token: z.string().min(20).max(100) }).parse(request.body);
    const outcome = await acceptInvitation(pool, token, request.identity);
    return outcome.status === 'joined' ? outcome : reply.code(410).send(outcome);
  });

  app.get('/books/:bookId/members', async (request) => {
    const { bookId } = bookParams.parse(request.params);
    await requireBookRole(pool, bookId, request.identity, 'reader');
    return listMembers(pool, bookId);
  });

  app.patch('/books/:bookId/members/:userId', async (request, reply) => {
    const { bookId, userId } = z.object({ bookId: ID, userId: z.string().min(1).max(128) }).parse(request.params);
    const { role } = z.object({ role: SHARED_ROLE }).parse(request.body);
    await requireBookRole(pool, bookId, request.identity, 'owner');
    return reply.code((await setMemberRole(pool, bookId, userId, role)) ? 204 : 404).send();
  });

  app.delete('/books/:bookId/members/:userId', async (request, reply) => {
    const { bookId, userId } = z.object({ bookId: ID, userId: z.string().min(1).max(128) }).parse(request.params);
    const leaving = userId === request.identity.userId;
    await requireBookRole(pool, bookId, request.identity, leaving ? 'reader' : 'owner');
    return reply.code((await removeMember(pool, bookId, userId)) ? 204 : 404).send();
  });

  app.get('/books/:bookId/chapters/:chapterId/versions', async (request) => {
    const { bookId, chapterId } = z.object({ bookId: ID, chapterId: ID }).parse(request.params);
    await requireBookRole(pool, bookId, request.identity, 'reader');
    return listVersions(pool, chapterDocumentName(bookId, chapterId));
  });

  app.get('/books/:bookId/chapters/:chapterId/versions/:versionId', async (request, reply) => {
    const { bookId, chapterId, versionId } = z.object({ bookId: ID, chapterId: ID, versionId: z.string().regex(/^\d{1,18}$/) }).parse(request.params);
    await requireBookRole(pool, bookId, request.identity, 'reader');
    const data = await readVersion(pool, chapterDocumentName(bookId, chapterId), versionId);
    if (!data) return reply.code(404).send({ error: 'unknown' });
    return reply.type('application/octet-stream').header('cache-control', 'private, no-store').send(data);
  });
}

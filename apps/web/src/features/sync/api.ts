import type { BookInvitation, BookMember, BookRole, ChapterVersionMeta, CreatedInvitation, SubscriptionStatus, SyncChange, SyncResponse } from '@moonbook/shared';
import { validSession } from '../account/oidc';
import { apiUrl } from '../account/session';

export class ApiError extends Error {
  constructor(public readonly status: number) {
    super(`api ${status}`);
  }
}

/** Appel authentifié à l'API Moonbook ; n'existe que pour un auteur connecté (FR26, FR30). */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const base = apiUrl();
  const session = await validSession();
  if (!base || !session) throw new ApiError(401);
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...init.headers, authorization: `Bearer ${session.accessToken}` },
  });
  if (!response.ok) throw new ApiError(response.status);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export async function apiBinary(path: string): Promise<Uint8Array> {
  const base = apiUrl();
  const session = await validSession();
  if (!base || !session) throw new ApiError(401);
  const response = await fetch(`${base}${path}`, {
    headers: { authorization: `Bearer ${session.accessToken}` },
  });
  if (!response.ok) throw new ApiError(response.status);
  return new Uint8Array(await response.arrayBuffer());
}

export function pushPull(bookId: string, since: number, changes: SyncChange[]): Promise<SyncResponse> {
  return api(`/books/${encodeURIComponent(bookId)}/sync`, { method: 'POST', body: JSON.stringify({ since, changes }) });
}

export function remoteBooks(): Promise<{ id: string; role: BookRole }[]> {
  return api('/books');
}

export async function uploadAsset(bookId: string, assetId: string, blob: Blob): Promise<void> {
  const { url } = await api<{ url: string }>(`/books/${encodeURIComponent(bookId)}/assets/${encodeURIComponent(assetId)}/upload`, { method: 'POST', body: '{}' });
  const response = await fetch(url, { method: 'PUT', body: blob, headers: { 'x-ms-blob-type': 'BlockBlob', 'content-type': blob.type || 'application/octet-stream' } });
  if (!response.ok) throw new ApiError(response.status);
}

export async function downloadAsset(bookId: string, assetId: string): Promise<Blob> {
  const { url } = await api<{ url: string }>(`/books/${encodeURIComponent(bookId)}/assets/${encodeURIComponent(assetId)}`);
  const response = await fetch(url);
  if (!response.ok) throw new ApiError(response.status);
  return response.blob();
}

export function createBookInvitation(bookId: string, role: Exclude<BookRole, 'owner'>, email?: string): Promise<CreatedInvitation> {
  return api(`/books/${encodeURIComponent(bookId)}/invitations`, {
    method: 'POST',
    body: JSON.stringify({ role, ...(email?.trim() ? { email: email.trim() } : {}) }),
  });
}

export function listBookInvitations(bookId: string): Promise<BookInvitation[]> {
  return api(`/books/${encodeURIComponent(bookId)}/invitations`);
}

export function cancelBookInvitation(bookId: string, invitationId: string): Promise<void> {
  return api(`/books/${encodeURIComponent(bookId)}/invitations/${encodeURIComponent(invitationId)}`, { method: 'DELETE' });
}

export function acceptBookInvitation(token: string): Promise<{ status: 'joined'; bookId: string; role: Exclude<BookRole, 'owner'> }> {
  return api('/invitations/accept', { method: 'POST', body: JSON.stringify({ token }) });
}

export function listBookMembers(bookId: string): Promise<BookMember[]> {
  return api(`/books/${encodeURIComponent(bookId)}/members`);
}

export function updateBookMemberRole(bookId: string, userId: string, role: Exclude<BookRole, 'owner'>): Promise<void> {
  return api(`/books/${encodeURIComponent(bookId)}/members/${encodeURIComponent(userId)}`, { method: 'PATCH', body: JSON.stringify({ role }) });
}

export function removeBookMember(bookId: string, userId: string): Promise<void> {
  return api(`/books/${encodeURIComponent(bookId)}/members/${encodeURIComponent(userId)}`, { method: 'DELETE' });
}

export function listChapterVersions(bookId: string, chapterId: string): Promise<ChapterVersionMeta[]> {
  return api(`/books/${encodeURIComponent(bookId)}/chapters/${encodeURIComponent(chapterId)}/versions`);
}

export function readChapterVersion(bookId: string, chapterId: string, versionId: string): Promise<Uint8Array> {
  return apiBinary(`/books/${encodeURIComponent(bookId)}/chapters/${encodeURIComponent(chapterId)}/versions/${encodeURIComponent(versionId)}`);
}

export function fetchSubscription(): Promise<SubscriptionStatus> {
  return api('/billing/subscription');
}

export function startCheckout(tier: 'young_writers' | 'experienced_writers', returnUrl: string): Promise<{ url: string; mode: 'redirect' | 'simulated' }> {
  return api('/billing/checkout', { method: 'POST', body: JSON.stringify({ tier, returnUrl }) });
}

export function changeSubscriptionTier(tier: 'young_writers' | 'experienced_writers'): Promise<SubscriptionStatus> {
  return api('/billing/subscription', { method: 'PATCH', body: JSON.stringify({ tier }) });
}

export function cancelSubscription(): Promise<SubscriptionStatus> {
  return api('/billing/subscription/cancel', { method: 'POST', body: '{}' });
}

export function listInvoices(): Promise<{ id: string; date: string; amountEur: number; status: string; downloadUrl?: string }[]> {
  return api('/billing/invoices');
}

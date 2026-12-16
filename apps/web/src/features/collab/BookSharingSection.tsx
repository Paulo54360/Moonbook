import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { BookInvitation, BookMember, BookRole } from '@moonbook/shared';
import { Button } from '../../components/Button';
import { useToast } from '../../components/Toast';
import { apiUrl, useSession } from '../account/session';
import {
  cancelBookInvitation,
  createBookInvitation,
  listBookInvitations,
  listBookMembers,
  removeBookMember,
  updateBookMemberRole,
} from '../sync/api';
import { syncNow } from '../sync/engine';

interface BookSharingSectionProps {
  bookId: string;
}

/** Gestion des collaborateurs et invitations à usage unique (Stories 8.1 & 8.2). */
export function BookSharingSection({ bookId }: BookSharingSectionProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const session = useSession();
  const [members, setMembers] = useState<BookMember[]>([]);
  const [invitations, setInvitations] = useState<BookInvitation[]>([]);
  const [role, setRole] = useState<Exclude<BookRole, 'owner'>>('editor');
  const [email, setEmail] = useState('');
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const me = members.find((m) => m.userId === session?.userId);
  const isOwner = !me || me.role === 'owner';

  const load = useCallback(async () => {
    if (!apiUrl() || !session) return;
    try {
      const m = await listBookMembers(bookId);
      setMembers(m);
      const mine = m.find((x) => x.userId === session.userId);
      if (!mine || mine.role === 'owner') {
        setInvitations(await listBookInvitations(bookId));
      } else {
        setInvitations([]);
      }
    } catch {
      setMembers([]);
      setInvitations([]);
    } finally {
      setLoading(false);
    }
  }, [bookId, session]);

  useEffect(() => {
    let alive = true;
    if (!apiUrl() || !session) return;
    void listBookMembers(bookId)
      .then(async (m) => {
        if (!alive) return;
        setMembers(m);
        const mine = m.find((x) => x.userId === session.userId);
        const invs = !mine || mine.role === 'owner' ? await listBookInvitations(bookId) : [];
        if (alive) setInvitations(invs);
      })
      .catch(() => {
        if (!alive) return;
        setMembers([]);
        setInvitations([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [bookId, session]);

  if (!apiUrl() || !session) {
    return (
      <section className="sharing">
        <h2 className="section-label">{t('sharing.title')}</h2>
        <p className="muted">{t('sharing.syncRequired')}</p>
        <p>
          <Link to="/settings">{t('sharing.enableSync')}</Link>
        </p>
      </section>
    );
  }

  async function onCreateInvitation(e: React.FormEvent) {
    e.preventDefault();
    try {
      await syncNow();
      const created = await createBookInvitation(bookId, role, email);
      const link = `${window.location.origin}/invite/${created.token}`;
      setInviteLink(link);
      setEmail('');
      await load();
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(link).catch(() => undefined);
      }
      toast(t('sharing.linkReady'));
    } catch {
      toast(t('common.error'));
    }
  }

  async function onChangeRole(userId: string, nextRole: Exclude<BookRole, 'owner'>) {
    try {
      await updateBookMemberRole(bookId, userId, nextRole);
      await load();
      toast(t('sharing.roleUpdated'));
    } catch {
      toast(t('common.error'));
    }
  }

  async function onRemoveMember(userId: string, self: boolean) {
    try {
      await removeBookMember(bookId, userId);
      if (self) {
        await syncNow();
        navigate('/library', { replace: true });
      } else {
        await load();
        toast(t('sharing.memberRemoved'));
      }
    } catch {
      toast(t('common.error'));
    }
  }

  async function onCancelInvitation(invitationId: string) {
    try {
      await cancelBookInvitation(bookId, invitationId);
      await load();
      toast(t('sharing.invitationCancelled'));
    } catch {
      toast(t('common.error'));
    }
  }

  return (
    <section className="sharing">
      <h2 className="section-label">{t('sharing.title')}</h2>
      {loading && members.length === 0 ? <p className="muted">{t('common.loading')}</p> : null}

      {isOwner ? (
        <form className="sharing__form" onSubmit={(e) => void onCreateInvitation(e)}>
          <div className="row">
            <input
              type="email"
              className="input"
              placeholder={t('sharing.emailOptional')}
              aria-label={t('sharing.emailOptional')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <select
              className="input sharing__select"
              aria-label={t('sharing.roleLabel')}
              value={role}
              onChange={(e) => setRole(e.target.value as Exclude<BookRole, 'owner'>)}
            >
              <option value="editor">{t('sharing.roles.editor')}</option>
              <option value="reader">{t('sharing.roles.reader')}</option>
            </select>
            <Button type="submit">{t('sharing.invite')}</Button>
          </div>
          <p className="muted">{t('sharing.linkHint')}</p>
        </form>
      ) : null}

      {inviteLink ? (
        <div className="sharing__link-box">
          <input className="input" readOnly value={inviteLink} aria-label={t('sharing.inviteLink')} />
          <Button
            variant="secondary"
            onClick={() => {
              void navigator.clipboard?.writeText(inviteLink);
              toast(t('sharing.copied'));
            }}
          >
            {t('sharing.copyLink')}
          </Button>
        </div>
      ) : null}

      {members.length > 0 ? (
        <>
          <h3 className="section-label">{t('sharing.members')}</h3>
          <ul className="list">
            {members.map((member) => {
              const isSelf = member.userId === session.userId;
              return (
                <li key={member.userId} className="list-row">
                  <div className="list-row__body">
                    <span className="list-row__title">{member.email}</span>
                    <span className="list-row__sub">{t(`sharing.roles.${member.role}`)}</span>
                  </div>
                  <div className="row">
                    {isOwner && member.role !== 'owner' ? (
                      <>
                        <select
                          className="input sharing__select"
                          aria-label={t('sharing.roleFor', { email: member.email })}
                          value={member.role}
                          onChange={(e) => void onChangeRole(member.userId, e.target.value as Exclude<BookRole, 'owner'>)}
                        >
                          <option value="editor">{t('sharing.roles.editor')}</option>
                          <option value="reader">{t('sharing.roles.reader')}</option>
                        </select>
                        <Button variant="quiet" onClick={() => void onRemoveMember(member.userId, false)}>
                          {t('sharing.remove')}
                        </Button>
                      </>
                    ) : null}
                    {!isOwner && isSelf ? (
                      <Button variant="quiet" onClick={() => void onRemoveMember(member.userId, true)}>
                        {t('sharing.leave')}
                      </Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}

      {isOwner && invitations.length > 0 ? (
        <>
          <h3 className="section-label">{t('sharing.pendingInvitations')}</h3>
          <ul className="list">
            {invitations.map((inv) => (
              <li key={inv.id} className="list-row">
                <div className="list-row__body">
                  <span className="list-row__title">{inv.email || t('sharing.linkInvitation')}</span>
                  <span className="list-row__sub">
                    {t(`sharing.roles.${inv.role}`)} · {t('sharing.expiresOn', { date: new Date(inv.expiresAt).toLocaleDateString() })}
                  </span>
                </div>
                <Button variant="quiet" onClick={() => void onCancelInvitation(inv.id)}>
                  {t('common.cancel')}
                </Button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}

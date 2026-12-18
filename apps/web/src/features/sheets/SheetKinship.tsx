import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useTranslation } from "react-i18next";
import type { Kinship, Sheet } from "@moonbook/shared";
import { db } from "../../db/db";
import { linksOf } from "../../db/links";
import { KinshipError, removeKinship, setKinship } from "../../db/kinship";
import { Button, IconButton } from "../../components/Button";
import { Icon } from "../../components/Icon";
import { Dialog } from "../../components/Dialog";
import { useToast } from "../../components/Toast";

type Role = Kinship | "child";
const ROLES: Role[] = ["parent", "child", "spouse", "sibling"];

/** Liens de parenté d'un personnage : alimentent l'arbre généalogique (FR42). */
export function SheetKinship({ sheet }: { sheet: Sheet }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [role, setRole] = useState<Role>("parent");
  const [target, setTarget] = useState("");
  const data = useLiveQuery(async () => {
    const [links, characters] = await Promise.all([
      linksOf(sheet.id),
      db.sheets
        .where("[bookId+kind]")
        .equals([sheet.bookId, "character"])
        .toArray(),
    ]);
    return { links: links.filter((l) => l.kinship), characters };
  }, [sheet.id]);
  if (!data) return null;

  const others = data.characters.filter((c) => c.id !== sheet.id);
  const nameOf = (id: string) =>
    data.characters.find((c) => c.id === id)?.name ?? "";
  const otherRole = (link: (typeof data.links)[number]): Role => {
    if (link.kinship !== "parent") return link.kinship!;
    return link.fromId === sheet.id ? "child" : "parent";
  };

  async function save() {
    try {
      if (role === "child")
        await setKinship(sheet.bookId, target, sheet.id, "parent");
      else await setKinship(sheet.bookId, sheet.id, target, role);
      setAdding(false);
    } catch (error) {
      if (!(error instanceof KinshipError)) throw error;
      toast(
        t(error.reason === "self" ? "links.kinshipSelf" : "links.kinshipCycle"),
      );
    }
  }

  return (
    <section>
      <h2 className="section-label">{t("links.kinshipType")}</h2>
      {data.links.length > 0 && (
        <ul className="list">
          {data.links.map((link) => (
            <li key={link.id} className="list-row">
              <div className="list-row__body">
                <span className="list-row__main">
                  <span className="list-row__title">
                    {nameOf(link.fromId === sheet.id ? link.toId : link.fromId)}
                  </span>
                  <small>{t(`links.kinship.${otherRole(link)}`)}</small>
                </span>
              </div>
              <span className="list-row__actions">
                <IconButton
                  label={t("links.remove")}
                  onClick={() => void removeKinship(link)}
                >
                  <Icon name="trash" size={18} />
                </IconButton>
              </span>
            </li>
          ))}
        </ul>
      )}
      {others.length > 0 && (
        <Button
          variant="secondary"
          onClick={() => {
            setTarget(others[0]?.id ?? "");
            setRole("parent");
            setAdding(true);
          }}
        >
          {t("links.addKinship")}
        </Button>
      )}
      <Dialog
        open={adding}
        onOpenChange={setAdding}
        title={t("links.addKinship")}
        footer={
          <Button disabled={!target} onClick={() => void save()}>
            {t("common.save")}
          </Button>
        }
      >
        <label className="field">
          <span>{t("links.kinshipIs", { name: sheet.name })}</span>
          <select
            className="input"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {t(`links.kinship.${r}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{t("links.kinshipOf")}</span>
          <select
            className="input"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          >
            {others.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </Dialog>
    </section>
  );
}

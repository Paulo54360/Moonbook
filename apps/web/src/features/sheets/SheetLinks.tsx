import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useTranslation } from "react-i18next";
import * as Slider from "@radix-ui/react-slider";
import { linkLabel, type Sheet } from "@moonbook/shared";
import { db } from "../../db/db";
import { linksOf, removeLink, setLink } from "../../db/links";
import { Button, IconButton } from "../../components/Button";
import { Icon } from "../../components/Icon";
import { Dialog } from "../../components/Dialog";

export function RelationSlider({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
}) {
  return (
    <Slider.Root
      className="slider"
      min={-1}
      max={1}
      step={0.1}
      value={[value]}
      onValueChange={([v]) => onChange(v ?? 0)}
      aria-label={label}
    >
      <Slider.Track className="slider__track">
        <Slider.Range className="slider__range" />
      </Slider.Track>
      <Slider.Thumb className="slider__thumb" aria-label={label} />
    </Slider.Root>
  );
}

/** Liens ennemi ↔ allié : dits en mot et en couleur, jamais en couleur seule (FR16). */
export function SheetLinks({ sheet }: { sheet: Sheet }) {
  const { t } = useTranslation();
  const [adding, setAdding] = useState(false);
  const [target, setTarget] = useState("");
  const [value, setValue] = useState(0);
  const data = useLiveQuery(async () => {
    const [links, characters] = await Promise.all([
      linksOf(sheet.id),
      db.sheets
        .where("[bookId+kind]")
        .equals([sheet.bookId, "character"])
        .toArray(),
    ]);
    return { links, characters };
  }, [sheet.id]);
  if (!data) return null;

  const others = data.characters.filter((c) => c.id !== sheet.id);
  const nameOf = (id: string) =>
    data.characters.find((c) => c.id === id)?.name ?? "";
  const visibleLinks = data.links.filter(
    (link) => !link.kinship || link.value !== 0,
  );

  return (
    <section>
      <h2 className="section-label">{t("sheets.links")}</h2>
      {visibleLinks.length > 0 && (
        <ul className="list">
          {visibleLinks.map((link) => {
            const otherId = link.fromId === sheet.id ? link.toId : link.fromId;
            const label = linkLabel(link.value);
            return (
              <li key={link.id} className="list-row">
                <div className="list-row__body">
                  <span className="list-row__main">
                    <span className="list-row__title">{nameOf(otherId)}</span>
                    <small className={`relation relation--${label}`}>
                      {t(`links.${label}`)}
                    </small>
                  </span>
                </div>
                <span className="list-row__actions">
                  <IconButton
                    label={t("links.remove")}
                    onClick={() => void removeLink(link.id)}
                  >
                    <Icon name="trash" size={18} />
                  </IconButton>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {others.length > 0 && (
        <Button
          variant="secondary"
          onClick={() => {
            setTarget(others[0]?.id ?? "");
            setValue(0);
            setAdding(true);
          }}
        >
          {t("links.add")}
        </Button>
      )}
      <Dialog
        open={adding}
        onOpenChange={setAdding}
        title={t("links.add")}
        footer={
          <Button
            disabled={!target}
            onClick={async () => {
              await setLink(sheet.bookId, sheet.id, target, value);
              setAdding(false);
            }}
          >
            {t("common.save")}
          </Button>
        }
      >
        <label className="field">
          <span>{t("links.with")}</span>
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
        <div className="field">
          <span>
            {t("links.value")} —{" "}
            <b className={`relation relation--${linkLabel(value)}`}>
              {t(`links.${linkLabel(value)}`)}
            </b>
          </span>
          <RelationSlider
            value={value}
            onChange={setValue}
            label={t("links.value")}
          />
          <div className="slider__ends">
            <span>{t("links.enemy")}</span>
            <span>{t("links.ally")}</span>
          </div>
        </div>
      </Dialog>
    </section>
  );
}

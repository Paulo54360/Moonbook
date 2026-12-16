import { $, esc } from "../util.js";
import { t } from "../i18n.js";
import { go, currentChapter } from "../store.js";

const isEvening = () => new Date().getHours() >= 18 || new Date().getHours() < 5;

export function renderHome(book) {
  const chapter = currentChapter(book);
  const open = book.plots.filter((p) => !p.steps[3]).length;
  $("#main").innerHTML = `
    <div class="welcome">
      <p class="hint">${isEvening() ? t("evening") : t("hello")} · ${esc(book.title)}</p>
      <h1>${esc(t("resumeQ")(chapter?.title || "", book.title))}</h1>
      <div class="actions">
        <button id="resume">${t("resume")}</button>
        <button class="ghost" id="other">${t("other")}</button>
      </div>
      <div id="other-panel" class="panel" hidden>
        <p>${t("notesToFile")(book.inbox.length)} · ${t("openPlots")(open)}</p>
        <button class="ghost" data-go="inbox">${t("tabs").inbox}</button>
        <button class="ghost" data-go="plots">${t("tabs").plots}</button>
        <button class="ghost" data-go="map">${t("tabs").map}</button>
      </div>
    </div>`;
  $("#resume").onclick = () => go("write", { chapterId: chapter?.id });
  $("#other").onclick = () => ($("#other-panel").hidden = false);
  document.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => go(b.dataset.go)));
}

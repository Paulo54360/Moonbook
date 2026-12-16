import { $, $$, esc, uid } from "../util.js";
import { t } from "../i18n.js";
import { save, go } from "../store.js";

export function renderPlots(book) {
  const open = book.plots.filter((p) => !p.steps[3]).length;
  $("#main").innerHTML = `
    <h1>${t("tabs").plots} <span class="hint">· ${t("openPlots")(open)}</span></h1>
    <div class="row"><input class="grow" id="plot-title" placeholder="${t("plotAdd")}"><button id="plot-add">${t("add")}</button></div>
    <div style="margin-top:16px">${book.plots.map(card).join("") || `<p class="hint">${t("empty")}</p>`}</div>`;
  $("#plot-add").onclick = () => {
    const title = $("#plot-title").value.trim();
    if (!title) return;
    book.plots.push({ id: uid(), title, steps: [true, false, false, false] });
    save();
    go("plots");
  };
  $$("[data-step]").forEach((el) => (el.onchange = () => {
    const [id, i] = el.dataset.step.split(":");
    book.plots.find((p) => p.id === id).steps[Number(i)] = el.checked;
    save();
    go("plots");
  }));
}

function card(plot) {
  const done = plot.steps[3];
  const steps = t("steps").map((label, i) => `<label class="step"><input type="checkbox" data-step="${plot.id}:${i}" ${plot.steps[i] ? "checked" : ""}> ${label}</label>`).join("");
  return `<div class="card plot ${done ? "done" : ""}"><div class="row"><h3 class="grow">${esc(plot.title)}</h3>
    <span class="badge">${done ? t("plotDone") : t("plotOpen")}</span></div><div class="steps">${steps}</div></div>`;
}

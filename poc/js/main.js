import { $, $$, esc, uid, download } from "./util.js";
import { t } from "./i18n.js";
import { state, bind, save, go, openBook, closeBook, currentBook } from "./store.js";
import { renderLibrary } from "./views/library.js";
import { renderHome } from "./views/home.js";
import { renderWrite } from "./views/write.js";
import { renderSheets } from "./views/sheets.js";
import { renderMap } from "./views/map.js";
import { renderPlots } from "./views/plots.js";
import { renderInbox } from "./views/inbox.js";

const VIEWS = { home: renderHome, write: renderWrite, sheets: renderSheets, map: renderMap, plots: renderPlots, inbox: renderInbox };
const TABS = ["write", "sheets", "map", "plots", "inbox"];

function render() {
  const book = currentBook();
  document.documentElement.lang = state.lang;
  $("#tabs").hidden = !book;
  $("#search-box").hidden = !book;
  $("#btn-export").hidden = !book;
  $("#fab").hidden = !book;
  $("#fab").textContent = `✎ ${t("quick")}`;
  $("#btn-data").textContent = t("data");
  $("#btn-lang").textContent = state.lang.toUpperCase();
  $("#search").placeholder = t("search");
  if (!book) {
    document.body.classList.remove("focus");
    return renderLibrary();
  }
  $("#tabs").innerHTML = TABS.map((v) => {
    const badge = v === "inbox" && book.inbox.length ? ` (${book.inbox.length})` : "";
    return `<button data-view="${v}" class="${state.last.view === v ? "active" : ""}">${t("tabs")[v]}${badge}</button>`;
  }).join("");
  $$("#tabs button").forEach((b) => (b.onclick = () => go(b.dataset.view)));
  VIEWS[state.last.view](book);
}

function search(query) {
  const book = currentBook();
  const q = query.trim().toLowerCase();
  const box = $("#results");
  if (!book || q.length < 2) return (box.hidden = true);
  const hits = [
    ...book.chapters.filter((c) => (c.title + c.text).toLowerCase().includes(q)).map((c) => ({ label: c.title, view: "write", extra: { chapterId: c.id } })),
    ...book.sheets.filter((s) => (s.name + s.desc).toLowerCase().includes(q)).map((s) => ({ label: s.name, view: "sheets" })),
    ...book.places.filter((p) => p.name.toLowerCase().includes(q)).map((p) => ({ label: p.name, view: "map" })),
    ...book.plots.filter((p) => p.title.toLowerCase().includes(q)).map((p) => ({ label: p.title, view: "plots" })),
  ];
  box.hidden = !hits.length;
  box.innerHTML = hits.map((h, i) => `<button data-hit="${i}">${esc(h.label)} <span class="hint">${t("tabs")[h.view]}</span></button>`).join("");
  $$("[data-hit]", box).forEach((b) => (b.onclick = () => {
    const hit = hits[b.dataset.hit];
    box.hidden = true;
    $("#search").value = "";
    go(hit.view, hit.extra);
  }));
}

function bindShell() {
  $("#btn-library").onclick = closeBook;
  $("#btn-export").onclick = () => download(`${currentBook().title}.moonbook.json`, JSON.stringify(currentBook(), null, 2), "application/json");
  $("#btn-data").onclick = () => { $("#data-text").textContent = t("dataText"); $("#data-title").textContent = t("data"); $("#data").showModal(); };
  $("#btn-lang").onclick = () => { state.lang = state.lang === "fr" ? "en" : "fr"; save(); render(); };
  $("#search").oninput = (e) => search(e.target.value);
  $("#fab").onclick = () => { $("#quick-text").value = ""; $("#quick-text").placeholder = t("quickPh"); $("#quick").showModal(); $("#quick-text").focus(); };
  $("#quick").addEventListener("close", () => {
    const text = $("#quick-text").value.trim();
    const book = currentBook();
    if (!text || !book) return;
    book.inbox.push({ id: uid(), text });
    save();
    render();
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && document.body.classList.remove("focus"));
}

bind(render);
bindShell();
if (currentBook()) state.last.view = "home";
render();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");

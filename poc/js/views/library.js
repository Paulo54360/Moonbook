import { $, $$, esc, uid, readFile } from "../util.js";
import { t } from "../i18n.js";
import { state, openBook, addBook, emptyBook } from "../store.js";
import { createDemoBook } from "../seed.js";

export function renderLibrary() {
  $("#main").innerHTML = `
    <h1>${t("library")}</h1>
    ${state.books.length
      ? `<div class="shelf">${state.books.map((b) => `<button class="book" data-id="${b.id}">${esc(b.title)}</button>`).join("")}</div>`
      : `<p class="hint">${t("shelf")}</p>`}
    <section class="card form">
      <h2>${t("newBook")}</h2>
      <label>${t("pitchAsk")}</label><input id="nb-pitch" placeholder="${t("pitchPh")}">
      <label>${t("styleAsk")}</label><input id="nb-style" placeholder="${t("stylePh")}">
      <label>${t("titleAsk")}</label><input id="nb-title" placeholder="${t("titlePh")}">
      <div class="row"><button id="nb-create">${t("create")}</button>
      <button class="ghost" id="nb-demo">${t("tryDemo")}</button>
      <button class="ghost" id="nb-import">${t("importArchive")}</button></div>
    </section>`;
  $$(".book").forEach((el) => (el.onclick = () => openBook(el.dataset.id)));
  $("#nb-create").onclick = createFromForm;
  $("#nb-demo").onclick = () => openBook(createDemoBook().id);
  $("#nb-import").onclick = importArchive;
}

function createFromForm() {
  const pitch = $("#nb-pitch").value.trim();
  const title = $("#nb-title").value.trim() || pitch.slice(0, 40) || "Sans titre";
  const book = emptyBook(title, pitch, $("#nb-style").value.trim());
  book.chapters = [1, 2, 3].map((n) => ({ id: uid(), title: `${t("act")} ${n}`, text: "" }));
  book.sheets = [{ id: uid(), name: t("mainChar"), role: "", desc: "", notes: [], links: [] }];
  if (pitch) book.plots = [{ id: uid(), title: pitch, steps: [true, false, false, false] }];
  addBook(book);
  openBook(book.id, "write");
}

async function importArchive() {
  try {
    const book = JSON.parse(await readFile(".json"));
    book.id = uid();
    addBook(book);
    openBook(book.id);
  } catch {
    alert(t("invalid"));
  }
}

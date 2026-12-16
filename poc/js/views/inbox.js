import { $, $$, esc } from "../util.js";
import { t } from "../i18n.js";
import { save, go } from "../store.js";

const guessSheet = (book, text) => book.sheets.find((s) => text.toLowerCase().includes(s.name.split(" ")[0].toLowerCase()));

export function renderInbox(book) {
  $("#main").innerHTML = `<h1>${t("inboxTitle")}</h1>${book.inbox.map((n) => card(book, n)).join("") || `<p class="hint">${t("inboxEmpty")}</p>`}`;
  $$("[data-file]").forEach((b) => (b.onclick = () => fileNote(book, b.dataset.file)));
}

function card(book, note) {
  const guess = guessSheet(book, note.text);
  const options = book.sheets.map((s) => `<option value="${s.id}" ${guess?.id === s.id ? "selected" : ""}>${esc(s.name)}</option>`).join("");
  return `<div class="card"><p>${esc(note.text)}</p>
    <div class="row"><select data-target="${note.id}">${options}</select>
    <button data-file="${note.id}">${t("fileIn")}</button></div>
    ${guess ? `<p class="hint">${t("suggestion")} : ${esc(guess.name)}</p>` : ""}</div>`;
}

function fileNote(book, noteId) {
  const note = book.inbox.find((n) => n.id === noteId);
  const sheet = book.sheets.find((s) => s.id === $(`[data-target="${noteId}"]`).value);
  sheet.notes.push(note.text);
  book.inbox = book.inbox.filter((n) => n.id !== noteId);
  save();
  go("inbox");
}

import { $, esc, uid } from "../util.js";
import { t } from "../i18n.js";
import { save, go, currentChapter } from "../store.js";

export const FORMATS = {
  poche: { label: "Poche", w: 300, h: 460, mm: "108mm 178mm" },
  a5: { label: "A5", w: 360, h: 520, mm: "148mm 210mm" },
  grand: { label: "Grand format", w: 400, h: 600, mm: "156mm 234mm" },
};
const FONTS = ["Georgia", "Garamond", "Palatino", "Helvetica", "Courier New"];

export function renderWrite(book) {
  const chapter = currentChapter(book);
  $("#main").innerHTML = `
    <div class="toolbar">
      <select id="chapter">${book.chapters.map((c) => `<option value="${c.id}" ${c.id === chapter.id ? "selected" : ""}>${esc(c.title)}</option>`).join("")}</select>
      <button class="ghost" id="add-chapter">${t("addChapter")}</button>
      <select id="font">${FONTS.map((f) => `<option ${f === book.font ? "selected" : ""}>${f}</option>`).join("")}</select>
      <select id="format">${Object.entries(FORMATS).map(([k, v]) => `<option value="${k}" ${k === book.format ? "selected" : ""}>${v.label}</option>`).join("")}</select>
      <button class="ghost" id="focus">${t("focus")}</button>
      <button class="ghost" id="pdf">${t("pdf")}</button>
    </div>
    <div class="editor">
      <textarea id="text" placeholder="${t("writePh")}">${esc(chapter.text)}</textarea>
      <div class="pages"><div class="page-flow" id="preview"></div></div>
    </div>`;
  const refresh = () => renderPreview(book, chapter);
  $("#text").oninput = (e) => { chapter.text = e.target.value; save(); refresh(); };
  $("#font").onchange = (e) => { book.font = e.target.value; save(); refresh(); };
  $("#format").onchange = (e) => { book.format = e.target.value; save(); refresh(); };
  $("#chapter").onchange = (e) => go("write", { chapterId: e.target.value });
  $("#add-chapter").onclick = () => addChapter(book);
  $("#focus").onclick = () => document.body.classList.toggle("focus");
  $("#pdf").onclick = () => exportPdf(book);
  refresh();
}

function addChapter(book) {
  const chapter = { id: uid(), title: `${t("chapter")} ${book.chapters.length + 1}`, text: "" };
  book.chapters.push(chapter);
  save();
  go("write", { chapterId: chapter.id });
}

function paragraphs(text) {
  return text.split(/\n+/).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join("");
}

function renderPreview(book, chapter) {
  const f = FORMATS[book.format];
  const el = $("#preview");
  Object.assign(el.style, { width: `${f.w}px`, height: `${f.h}px`, columnWidth: `${f.w - 72}px`, fontFamily: book.font });
  el.innerHTML = `<h2>${esc(chapter.title)}</h2>${paragraphs(chapter.text)}`;
}

function exportPdf(book) {
  const f = FORMATS[book.format];
  const body = book.chapters.map((c) => `<section><h2>${esc(c.title)}</h2>${paragraphs(c.text)}</section>`).join("");
  const win = window.open("", "_blank");
  win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(book.title)}</title><style>
    @page { size: ${f.mm}; margin: 16mm; }
    body { font-family: ${book.font}, serif; line-height: 1.5; }
    h1 { text-align: center; margin-top: 30%; page-break-after: always; }
    section { page-break-before: always; }
    p { margin: 0 0 .5em; text-indent: 1.4em; text-align: justify; }
  </style></head><body><h1>${esc(book.title)}</h1>${body}</body></html>`);
  win.document.close();
  win.print();
}

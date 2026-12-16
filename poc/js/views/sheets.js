import { $, $$, esc, uid, linkColor } from "../util.js";
import { t } from "../i18n.js";
import { save, go } from "../store.js";

let showWeb = false;

export function renderSheets(book) {
  $("#main").innerHTML = `
    <div class="row"><h1 class="grow">${t("tabs").sheets}</h1>
      <button class="ghost" id="toggle">${showWeb ? t("list") : t("web")}</button></div>
    ${showWeb ? web(book) : list(book)}`;
  $("#toggle").onclick = () => { showWeb = !showWeb; go("sheets"); };
  if (!showWeb) bindList(book);
}

function mentions(book, sheet) {
  const key = sheet.name.split(" ")[0].toLowerCase();
  const inChapters = book.chapters.filter((c) => c.text.toLowerCase().includes(key)).map((c) => c.title);
  const inPlaces = book.places.filter((p) => p.present.some((x) => x.sheetId === sheet.id)).map((p) => p.name);
  return [...inChapters, ...inPlaces];
}

function list(book) {
  const cards = book.sheets.map((s) => {
    const others = book.sheets.filter((o) => o.id !== s.id);
    const found = mentions(book, s);
    return `<div class="card">
      <h3>${esc(s.name)} <span class="hint">${esc(s.role || "")}</span></h3>
      <textarea data-desc="${s.id}" rows="3" placeholder="${t("descPh")}">${esc(s.desc)}</textarea>
      ${found.length ? `<p class="hint">↳ ${esc(found.join(" · "))}</p>` : ""}
      ${s.links.map((l) => linkLine(book, l)).join("")}
      ${s.notes.map((n) => `<p class="hint">📝 ${esc(n)}</p>`).join("")}
      ${others.length ? `<div class="row"><select data-linkto="${s.id}">${others.map((o) => `<option value="${o.id}">${esc(o.name)}</option>`).join("")}</select>
        <span class="hint">${t("enemy")}</span><input type="range" min="-100" max="100" value="0" data-linkval="${s.id}"><span class="hint">${t("ally")}</span>
        <button class="ghost" data-addlink="${s.id}">${t("link")}</button></div>` : ""}
    </div>`;
  }).join("");
  return `<div class="row"><input class="grow" id="sheet-name" placeholder="${t("sheetName")}"><button id="sheet-add">${t("add")}</button></div>
    <div style="margin-top:16px">${cards || `<p class="hint">${t("empty")}</p>`}</div>`;
}

function linkLine(book, link) {
  const other = book.sheets.find((s) => s.id === link.to);
  return other ? `<p><span class="dot" style="background:${linkColor(link.value)}"></span> ${esc(other.name)}</p>` : "";
}

function bindList(book) {
  $("#sheet-add").onclick = () => {
    const name = $("#sheet-name").value.trim();
    if (!name) return;
    book.sheets.push({ id: uid(), name, role: "", desc: "", notes: [], links: [] });
    save();
    go("sheets");
  };
  $$("[data-desc]").forEach((el) => (el.oninput = () => {
    book.sheets.find((s) => s.id === el.dataset.desc).desc = el.value;
    save();
  }));
  $$("[data-addlink]").forEach((b) => (b.onclick = () => {
    const id = b.dataset.addlink;
    const sheet = book.sheets.find((s) => s.id === id);
    const to = $(`[data-linkto="${id}"]`).value;
    const value = Number($(`[data-linkval="${id}"]`).value);
    sheet.links = sheet.links.filter((l) => l.to !== to).concat({ to, value });
    save();
    go("sheets");
  }));
}

function web(book) {
  const n = book.sheets.length;
  const pos = book.sheets.map((s, i) => ({ s, x: 300 + 210 * Math.cos((2 * Math.PI * i) / n), y: 260 + 190 * Math.sin((2 * Math.PI * i) / n) }));
  const at = (id) => pos.find((p) => p.s.id === id);
  const lines = pos.flatMap((p) => p.s.links.map((l) => {
    const q = at(l.to);
    return q ? `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="${linkColor(l.value)}" stroke-width="${2 + Math.abs(l.value) / 25}" stroke-linecap="round"/>` : "";
  })).join("");
  const nodes = pos.map((p) => `<g><circle cx="${p.x}" cy="${p.y}" r="34" fill="#fbf6ee" stroke="#5a3e2b" stroke-width="3"/>
    <text x="${p.x}" y="${p.y + 5}" text-anchor="middle" font-size="13" fill="#3a2a1e">${esc(p.s.name.split(" ")[0])}</text></g>`).join("");
  return `<svg class="web" viewBox="0 0 600 520">${lines}${nodes}</svg>
    <p class="hint"><span class="dot" style="background:${linkColor(-100)}"></span> ${t("enemy")} · <span class="dot" style="background:${linkColor(100)}"></span> ${t("ally")}</p>`;
}

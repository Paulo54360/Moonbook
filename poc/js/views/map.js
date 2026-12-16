import { $, $$, esc, uid, readFile } from "../util.js";
import { t } from "../i18n.js";
import { save, go } from "../store.js";
import { defaultMapImage } from "../mapart.js";

let selectedId = null;
let pinMode = false;

export function renderMap(book) {
  const place = book.places.find((p) => p.id === selectedId);
  $("#main").innerHTML = `
    <div class="row"><h1 class="grow">${t("tabs").map}</h1>
      <button class="ghost" id="pin-mode">${pinMode ? "✔ " : ""}${t("mapPin")}</button>
      <button class="ghost" id="map-import">${t("mapImport")}</button></div>
    <p class="hint">${pinMode ? t("mapHint") : t("noPlace")}</p>
    <div class="map-layout"><div class="map-view"><div class="map-inner" id="map-inner">
      <img src="${book.map.image || defaultMapImage()}" alt="">
      ${book.places.map((p) => `<button class="pin ${p.id === selectedId ? "on" : ""}" data-pin="${p.id}" style="left:${p.x}%;top:${p.y}%" title="${esc(p.name)}"></button>`).join("")}
    </div></div>${place ? panel(book, place) : ""}</div>`;
  focusOn(place);
  bind(book);
}

function focusOn(place) {
  const inner = $("#map-inner");
  if (!place) return;
  inner.style.transformOrigin = `${place.x}% ${place.y}%`;
  requestAnimationFrame(() => (inner.style.transform = "scale(1.7)"));
}

function panel(book, place) {
  const present = place.present.map((x) => {
    const s = book.sheets.find((o) => o.id === x.sheetId);
    return s ? `<li><b>${esc(s.name)}</b> — ${esc(x.doing)}</li>` : "";
  }).join("");
  const options = book.sheets.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("");
  return `<aside class="card place"><h3>${esc(place.name)}</h3>
    <textarea id="place-desc" rows="3">${esc(place.desc)}</textarea>
    <h4>${t("present")}</h4><ul>${present}</ul>
    <div class="row"><select id="who">${options}</select><input id="doing" placeholder="${t("doing")}"><button id="add-present">${t("add")}</button></div></aside>`;
}

function bind(book) {
  $("#pin-mode").onclick = () => { pinMode = !pinMode; go("map"); };
  $("#map-import").onclick = async () => {
    book.map.image = await readFile("image/*", "dataUrl");
    save();
    go("map");
  };
  $$("[data-pin]").forEach((el) => (el.onclick = (e) => { e.stopPropagation(); selectedId = el.dataset.pin; go("map"); }));
  $(".map-view").onclick = (e) => onMapClick(book, e);
  const place = book.places.find((p) => p.id === selectedId);
  if (!place) return;
  $("#place-desc").oninput = (e) => { place.desc = e.target.value; save(); };
  $("#add-present").onclick = () => {
    const doing = $("#doing").value.trim();
    if (!doing) return;
    place.present.push({ sheetId: $("#who").value, doing });
    save();
    go("map");
  };
}

function onMapClick(book, e) {
  if (!pinMode) {
    selectedId = null;
    return go("map");
  }
  const rect = $("#map-inner").getBoundingClientRect();
  const name = prompt(t("placeName"));
  if (!name) return;
  const place = { id: uid(), name, desc: "", present: [], x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 };
  book.places.push(place);
  selectedId = place.id;
  pinMode = false;
  save();
  go("map");
}

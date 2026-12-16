export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const uid = () => Math.random().toString(36).slice(2, 10);
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function download(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  Object.assign(document.createElement("a"), { href: url, download: filename }).click();
  URL.revokeObjectURL(url);
}

export function readFile(accept, as = "text") {
  return new Promise((resolve) => {
    const input = Object.assign(document.createElement("input"), { type: "file", accept });
    input.onchange = () => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      as === "dataUrl" ? reader.readAsDataURL(input.files[0]) : reader.readAsText(input.files[0]);
    };
    input.click();
  });
}

export function linkColor(value) {
  const t = (value + 100) / 200;
  const r = Math.round(190 - 90 * t);
  const g = Math.round(60 + 110 * t);
  return `rgb(${r},${g},70)`;
}

import { uid } from "./util.js";

const KEY = "moonbook-demo-v1";

export const state = read();
let onChange = () => {};

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { books: [], last: null, lang: detectLang() };
  } catch {
    return { books: [], last: null, lang: detectLang() };
  }
}

function detectLang() {
  return navigator.language?.startsWith("en") ? "en" : "fr";
}

export function bind(render) {
  onChange = render;
}

export function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function go(view, extra = {}) {
  state.last = { ...state.last, view, ...extra };
  save();
  onChange();
}

export function openBook(bookId, view = "home") {
  state.last = { bookId, view, chapterId: null };
  save();
  onChange();
}

export function closeBook() {
  state.last = null;
  save();
  onChange();
}

export const currentBook = () => state.books.find((b) => b.id === state.last?.bookId);

export function currentChapter(book) {
  return book.chapters.find((c) => c.id === state.last?.chapterId) || book.chapters[0];
}

export function addBook(book) {
  state.books.push(book);
  save();
  return book;
}

export function emptyBook(title, pitch, style) {
  return {
    id: uid(), title, pitch, style, font: "Georgia", format: "poche",
    chapters: [], sheets: [], places: [], plots: [], inbox: [], map: { image: null },
  };
}

import { uid } from "./util.js";
import { state, addBook, emptyBook } from "./store.js";

const COPY = {
  fr: {
    title: "Les Cendres d'Aurelys",
    pitch: "Une mage exilée revient dans un royaume qu'on croit mort pour découvrir qui a brûlé sa bibliothèque.",
    style: "Fantasy sombre",
    chapters: [
      ["Prologue : la bibliothèque brûle", "La fumée montait encore des tours d'Aurelys quand Elara franchit les portes de la citadelle.\n\nElle avait juré de ne jamais revenir. Dix ans d'exil n'avaient pas éteint la vision : des milliers de livres qui se tordent dans les flammes, et un homme debout au milieu du brasier qui ne brûle pas.\n\nKael l'attendait sur les marches, l'épée au côté, la mine défaite."],
      ["Chapitre 1 : Port-Brume", "Le port s'éveillait dans une brume épaisse. Les marins parlaient à voix basse d'une reine qui ne sortait plus de ses appartements.\n\nElara écoutait sans rien dire, la capuche rabattue. Quelqu'un, ici, savait ce qui s'était passé cette nuit-là."],
    ],
    sheets: [
      ["Elara Voss-Danil", "Mage exilée", "Brune, regard gris. Brûle les mauvais souvenirs en les écrivant. Cherche la vérité sur la nuit du feu."],
      ["Kael Brandt", "Chevalier de la Garde", "Loyal jusqu'à l'aveuglement. Cache une dette envers la reine."],
      ["Maren d'Aurelys", "Reine recluse", "Ne se montre plus depuis le feu. Tient la clé de la salle des archives."],
      ["Voss", "Conseiller de la Couronne", "Sourire aimable, mains toujours propres. Quelqu'un lui a donné les clés de la nuit."],
    ],
    links: [[0, 1, 70], [0, 3, -80], [1, 2, 40], [2, 3, -30], [1, 3, -50]],
    places: [
      ["Citadelle d'Aurelys", 62, 28, "Cœur du royaume, à moitié en ruine.", [[0, "inspecte les décombres"], [1, "monte la garde"]]],
      ["Port-Brume", 28, 58, "Un port de contrebandiers noyé dans le brouillard.", [[0, "cherche un témoin"]]],
      ["Forêt d'Ysmir", 40, 56, "Les arbres y chuchotent aux voyageurs.", [[3, "rencontre un contact"]]],
      ["Cols de Cendre", 71, 24, "Passage glacé vers les terres du nord.", []],
    ],
    plots: [
      ["Qui a brûlé la bibliothèque ?", [true, true, false, false]],
      ["Quelle dette lie Kael à la reine ?", [true, false, false, false]],
      ["Pourquoi Maren ne sort-elle plus ?", [true, true, true, true]],
    ],
    inbox: ["Elara pourrait reconnaître l'écriture de Voss sur une lettre brûlée.", "Idée : un duel sous la pluie aux Cols de Cendre."],
  },
  en: {
    title: "The Ashes of Aurelys",
    pitch: "An exiled mage returns to a kingdom thought dead to find out who burned her library.",
    style: "Dark fantasy",
    chapters: [
      ["Prologue: the library burns", "Smoke still rose from the towers of Aurelys when Elara crossed the citadel gates.\n\nShe had sworn never to return. Ten years of exile had not dimmed the vision: thousands of books twisting in flames, and a man standing in the blaze who does not burn.\n\nKael waited on the steps, sword at his side, his face drawn."],
      ["Chapter 1: Port-Brume", "The harbour woke in a thick fog. Sailors whispered about a queen who no longer left her chambers.\n\nElara listened in silence, hood drawn. Someone here knew what happened that night."],
    ],
    sheets: [
      ["Elara Voss-Danil", "Exiled mage", "Dark hair, grey eyes. Burns bad memories by writing them down. Seeks the truth about the night of the fire."],
      ["Kael Brandt", "Knight of the Guard", "Loyal to the point of blindness. Hides a debt to the queen."],
      ["Maren of Aurelys", "Recluse queen", "Unseen since the fire. Holds the key to the archive room."],
      ["Voss", "Crown counsellor", "Pleasant smile, always clean hands. Someone handed him the keys to that night."],
    ],
    links: [[0, 1, 70], [0, 3, -80], [1, 2, 40], [2, 3, -30], [1, 3, -50]],
    places: [
      ["Aurelys Citadel", 62, 28, "Heart of the kingdom, half in ruins.", [[0, "searches the rubble"], [1, "stands guard"]]],
      ["Port-Brume", 28, 58, "A smugglers' port drowned in fog.", [[0, "looks for a witness"]]],
      ["Ysmir Forest", 40, 56, "The trees whisper to travellers.", [[3, "meets a contact"]]],
      ["Ash Passes", 71, 24, "Freezing road to the northern lands.", []],
    ],
    plots: [
      ["Who burned the library?", [true, true, false, false]],
      ["What debt ties Kael to the queen?", [true, false, false, false]],
      ["Why does Maren no longer come out?", [true, true, true, true]],
    ],
    inbox: ["Elara might recognise Voss's handwriting on a burned letter.", "Idea: a duel in the rain at the Ash Passes."],
  },
};

export function createDemoBook() {
  const c = COPY[state.lang];
  const book = emptyBook(c.title, c.pitch, c.style);
  book.chapters = c.chapters.map(([title, text]) => ({ id: uid(), title, text }));
  book.sheets = c.sheets.map(([name, role, desc]) => ({ id: uid(), name, role, desc, notes: [], links: [] }));
  c.links.forEach(([a, b, value]) => book.sheets[a].links.push({ to: book.sheets[b].id, value }));
  book.places = c.places.map(([name, x, y, desc, present]) => ({
    id: uid(), name, x, y, desc, present: present.map(([i, doing]) => ({ sheetId: book.sheets[i].id, doing })),
  }));
  book.plots = c.plots.map(([title, steps]) => ({ id: uid(), title, steps }));
  book.inbox = c.inbox.map((text) => ({ id: uid(), text }));
  return addBook(book);
}

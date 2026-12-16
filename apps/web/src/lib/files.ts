/** Enregistre un fichier produit sur l'appareil. Sur mobile, la feuille de partage du système prend le relais. */
export type FileSaver = (blob: Blob, fileName: string) => Promise<void>;

const browserSave: FileSaver = async (blob, fileName) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

let saver: FileSaver = browserSave;

export function setFileSaver(next: FileSaver): void {
  saver = next;
}

export function saveFile(blob: Blob, fileName: string): Promise<void> {
  return saver(blob, fileName);
}

export function safeFileName(title: string): string {
  return (
    title
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/[^\w\- ]+/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 60) || 'moonbook'
  );
}

import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import type { FileSaver } from '../lib/files';

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Sur téléphone : fichier écrit dans le cache puis feuille de partage du système (Story 6.1). */
export const shareSheetSaver: FileSaver = async (blob, fileName) => {
  const { uri } = await Filesystem.writeFile({ path: fileName, data: await toBase64(blob), directory: Directory.Cache });
  await Share.share({ title: fileName, files: [uri] });
};

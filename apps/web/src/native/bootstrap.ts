import { App } from '@capacitor/app';
import { Keyboard } from '@capacitor/keyboard';
import { setFileSaver } from '../lib/files';
import { shareSheetSaver } from './files';
import { isNative } from './platform';

export const QUICK_NOTE_URL = 'moonbook://note';

/** Raccordements propres au téléphone ; aucune logique métier côté natif (AD-2). */
export function bootstrapNative(): void {
  if (!isNative()) return;
  setFileSaver(shareSheetSaver);
  void Keyboard.addListener('keyboardDidShow', () => {
    document.activeElement?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
  });
  void App.addListener('appUrlOpen', ({ url }) => {
    if (url.startsWith(QUICK_NOTE_URL)) window.location.replace('/?note=1');
  });
}

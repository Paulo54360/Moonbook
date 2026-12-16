import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import type { DictationOptions, DictationSession } from '../lib/dictation';

export async function nativeDictationAvailable(): Promise<boolean> {
  try {
    return (await SpeechRecognition.available()).available;
  } catch {
    return false;
  }
}

/** Reconnaissance vocale du système (iOS Speech, Android SpeechRecognizer). */
export function startNativeDictation(options: DictationOptions): DictationSession {
  void (async () => {
    try {
      const permission = await SpeechRecognition.requestPermissions();
      if (permission.speechRecognition !== 'granted') return options.onError('denied');
      const result = await SpeechRecognition.start({ language: options.lang, partialResults: false, popup: false, maxResults: 1 });
      const text = result.matches?.[0]?.trim();
      if (text) options.onText(text);
    } catch {
      options.onError('other');
    } finally {
      options.onEnd();
    }
  })();
  return { stop: () => void SpeechRecognition.stop() };
}

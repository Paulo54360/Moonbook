/** Dictée par la reconnaissance vocale du système. Moonbook n'envoie ni audio ni texte à ses propres serveurs. */

interface RecognitionResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
  resultIndex: number;
}

interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  processLocally?: boolean;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface RecognitionConstructor {
  new (): Recognition;
  available?: (options: { langs: string[]; processLocally: boolean }) => Promise<string>;
}

function recognitionClass(): RecognitionConstructor | undefined {
  const w = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export function dictationAvailable(): boolean {
  return recognitionClass() !== undefined;
}

/** Vrai si la reconnaissance peut se faire sur l'appareil, sans envoyer l'audio. */
export async function onDeviceDictation(lang: string): Promise<boolean> {
  const Klass = recognitionClass();
  if (!Klass?.available) return false;
  try {
    return (await Klass.available({ langs: [lang], processLocally: true })) === 'available';
  } catch {
    return false;
  }
}

export interface DictationSession {
  stop: () => void;
}

export interface DictationOptions {
  lang: string;
  onDevice: boolean;
  onText: (text: string) => void;
  onError: (error: 'denied' | 'other') => void;
  onEnd: () => void;
}

export function startDictation(options: DictationOptions): DictationSession | undefined {
  const Klass = recognitionClass();
  if (!Klass) return undefined;
  const recognition = new Klass();
  recognition.lang = options.lang;
  recognition.interimResults = false;
  recognition.continuous = true;
  if (options.onDevice) recognition.processLocally = true;
  recognition.onresult = (event) => {
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      if (result?.isFinal && result[0]) options.onText(result[0].transcript.trim());
    }
  };
  recognition.onerror = (event) => options.onError(event.error === 'not-allowed' || event.error === 'service-not-allowed' ? 'denied' : 'other');
  recognition.onend = options.onEnd;
  recognition.start();
  return { stop: () => recognition.stop() };
}

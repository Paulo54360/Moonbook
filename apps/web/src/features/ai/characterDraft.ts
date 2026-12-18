import type { Sheet, SheetField } from '@moonbook/shared';
import { AiRequestError, chat, type ChatMessage } from './aiClient';

export interface CharacterDraft {
  name: string;
  role: string;
  description: string;
  fields: SheetField[];
}

const SYSTEM = [
  'Tu aides un auteur à créer un personnage pour son livre.',
  'Réponds uniquement par un objet JSON de la forme {"name": string, "role": string, "description": string, "fields": [{"label": string, "value": string}]}.',
  'Écris dans la langue de la demande. Reste cohérent avec les fiches fournies, sans les recopier.',
].join(' ');

function describeSheet(sheet: Sheet): string {
  const fields = sheet.fields.map((f) => `${f.label} : ${f.value}`).join(' ; ');
  return [`- ${sheet.name} (${sheet.role})`, sheet.description, fields].filter(Boolean).join(' — ');
}

/** Exactement ce qui part : la demande et les fiches cochées, jamais les chapitres. */
export function buildCharacterMessages(request: string, context: Sheet[]): ChatMessage[] {
  const attached = context.length > 0 ? `\n\nFiches jointes :\n${context.map(describeSheet).join('\n')}` : '';
  return [
    { role: 'system', content: SYSTEM },
    { role: 'user', content: `${request.trim()}${attached}` },
  ];
}

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

export function parseCharacterDraft(reply: string): CharacterDraft | null {
  const start = reply.indexOf('{');
  const end = reply.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const raw = JSON.parse(reply.slice(start, end + 1)) as Record<string, unknown>;
    const name = text(raw.name);
    if (!name) return null;
    const fields = Array.isArray(raw.fields)
      ? raw.fields.flatMap((f: { label?: unknown; value?: unknown }) => (text(f?.label) ? [{ label: text(f.label), value: text(f.value) }] : []))
      : [];
    return { name, role: text(raw.role), description: text(raw.description), fields };
  } catch {
    return null;
  }
}

export async function requestCharacterDraft(messages: ChatMessage[]): Promise<CharacterDraft> {
  const draft = parseCharacterDraft(await chat(messages));
  if (!draft) throw new AiRequestError('response');
  return draft;
}

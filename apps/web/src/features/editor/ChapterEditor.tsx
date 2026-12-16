import { useEffect, useMemo, useRef } from 'react';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Collaboration from '@tiptap/extension-collaboration';
import { Focus, Placeholder } from '@tiptap/extensions';
import type { HocuspocusProvider } from '@hocuspocus/provider';
import type * as Y from 'yjs';
import { useTranslation } from 'react-i18next';
import { normalize } from '../../lib/names';
import { FRAGMENT } from '../../db/chapterDoc';
import { createPresenceExtension } from '../collab/presence';

interface ChapterEditorProps {
  doc: Y.Doc;
  provider?: HocuspocusProvider;
  readOnly?: boolean;
  initialCursor?: number;
  find?: string;
  onReady: (editor: Editor) => void;
  onCursor: (position: number, textBefore: string) => void;
}

/** Première occurrence du texte cherché (sans accents ni casse) dans le chapitre (Story 2.6). */
function findInDoc(editor: Editor, query: string): { from: number; to: number } | undefined {
  const needle = normalize(query.trim());
  if (!needle) return undefined;
  let found: { from: number; to: number } | undefined;
  editor.state.doc.descendants((node, pos) => {
    if (found || !node.isText || !node.text) return !found;
    const index = normalize(node.text).indexOf(needle);
    if (index >= 0) found = { from: pos + index, to: pos + index + needle.length };
    return false;
  });
  return found;
}

/** Éditeur Tiptap lié au document Yjs du chapitre (AD-3). Aucun ornement autour du texte. */
export function ChapterEditor({ doc, provider, readOnly = false, initialCursor, find, onReady, onCursor }: ChapterEditorProps) {
  const { t } = useTranslation();
  const restored = useRef(false);
  const presence = useMemo(() => createPresenceExtension(provider), [provider]);
  const editor = useEditor(
    {
      editable: !readOnly,
      extensions: [
        StarterKit.configure({ undoRedo: false, heading: { levels: [2] }, code: false, codeBlock: false }),
        Collaboration.configure({ document: doc, field: FRAGMENT }),
        Placeholder.configure({ placeholder: t('editor.placeholder') }),
        Focus.configure({ className: 'is-current', mode: 'shallowest' }),
        ...(presence ? [presence] : []),
      ],
      editorProps: {
        attributes: { class: 'chapter-text', 'aria-label': t('editor.chapterTitle'), spellcheck: 'true', lang: document.documentElement.lang },
      },
      onSelectionUpdate: ({ editor: current }) => {
        const { from } = current.state.selection;
        onCursor(from, current.state.doc.textBetween(Math.max(0, from - 80), from, '\n'));
      },
    },
    [doc, presence],
  );

  useEffect(() => {
    if (editor && editor.isEditable !== !readOnly) editor.setEditable(!readOnly);
  }, [editor, readOnly]);

  useEffect(() => {
    if (!editor) return;
    onReady(editor);
    if (restored.current) return;
    const match = find ? findInDoc(editor, find) : undefined;
    if (match) {
      restored.current = true;
      editor.chain().focus().setTextSelection(match).scrollIntoView().run();
      return;
    }
    if (initialCursor === undefined) return;
    restored.current = true;
    const position = Math.min(initialCursor, editor.state.doc.content.size);
    editor.chain().focus().setTextSelection(position).scrollIntoView().run();
  }, [editor, initialCursor, find, onReady]);

  return <EditorContent editor={editor} />;
}

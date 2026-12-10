import { type Editor } from '@tiptap/react';
import {
  Bold,
  Strikethrough,
  Italic,
  List,
  ListOrdered,
  Heading2,
  Underline,
  Quote,
  Undo,
  Redo,
  Code,
} from 'lucide-react';

type Props = {
  editor: Editor | null;
};

export function Toolbar({ editor }: Props) {
  if (!editor) {
    return null;
  }

  const controlClass = (active = false) =>
    `min-h-11 min-w-11 rounded-lg p-2 transition-colors ${
      active ? 'bg-sky-700 text-white' : 'text-sky-800 hover:bg-sky-50'
    }`;

  return (
    <div
      role="toolbar"
      aria-label="Format teks deskripsi"
      className="flex w-full flex-wrap items-center justify-start gap-2 rounded-tl-md rounded-tr-md border-b border-gray-200 px-4 py-3"
    >
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={controlClass(editor.isActive('bold'))}
        aria-label="Tebal"
        aria-pressed={editor.isActive('bold')}
      >
        <Bold className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={controlClass(editor.isActive('italic'))}
        aria-label="Miring"
        aria-pressed={editor.isActive('italic')}
      >
        <Italic className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        className={controlClass(editor.isActive('underline'))}
        aria-label="Garis bawah"
        aria-pressed={editor.isActive('underline')}
      >
        <Underline className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        className={controlClass(editor.isActive('strike'))}
        aria-label="Coret"
        aria-pressed={editor.isActive('strike')}
      >
        <Strikethrough className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={controlClass(editor.isActive('heading', { level: 2 }))}
        aria-label="Judul tingkat 2"
        aria-pressed={editor.isActive('heading', { level: 2 })}
      >
        <Heading2 className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={controlClass(editor.isActive('bulletList'))}
        aria-label="Daftar berpoin"
        aria-pressed={editor.isActive('bulletList')}
      >
        <List className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={controlClass(editor.isActive('orderedList'))}
        aria-label="Daftar bernomor"
        aria-pressed={editor.isActive('orderedList')}
      >
        <ListOrdered className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={controlClass(editor.isActive('blockquote'))}
        aria-label="Kutipan"
        aria-pressed={editor.isActive('blockquote')}
      >
        <Quote className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleCode().run()}
        className={controlClass(editor.isActive('code'))}
        aria-label="Kode"
        aria-pressed={editor.isActive('code')}
      >
        <Code className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().undo().run()}
        className={controlClass()}
        aria-label="Urungkan"
        disabled={!editor.can().undo()}
      >
        <Undo className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().redo().run()}
        className={controlClass()}
        aria-label="Ulangi"
        disabled={!editor.can().redo()}
      >
        <Redo className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}

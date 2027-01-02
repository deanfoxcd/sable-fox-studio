'use client';

import { useEditorState } from '@tiptap/react';
import type { Editor } from '@tiptap/react';

import { FONTS, SIZES } from '@/app/_lib/journal';

function setLink(editor: Editor) {
  const current = editor.getAttributes('link').href ?? '';
  const answer = prompt(
    'Web address (leave empty to remove the link)',
    current
  );
  if (answer === null) return;

  const chain = editor.chain().focus().extendMarkRange('link');
  const address = answer.trim();
  if (!address) return chain.unsetLink().run();

  const href = /^(https?:|mailto:|\/)/i.test(address)
    ? address
    : `https://${address}`;

  // With nothing selected there is no text to turn into a link
  if (editor.state.selection.empty && !current)
    chain
      .insertContent({
        type: 'text',
        text: address,
        marks: [{ type: 'link', attrs: { href } }],
      })
      .run();
  else chain.setLink({ href }).run();
}

interface ToolbarButtonProps {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function ToolbarButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: ToolbarButtonProps) {
  return (
    <button
      type='button'
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className='min-w-10 rounded-md border border-gray-600 px-2 py-1 text-lg hover:bg-white/10 disabled:opacity-40 aria-pressed:bg-gray-300 aria-pressed:text-gray-900'
    >
      {children}
    </button>
  );
}

interface JournalToolbarProps {
  editor: Editor;
}

export default function JournalToolbar({ editor }: JournalToolbarProps) {
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      font: editor.getAttributes('textStyle').fontFamily ?? '',
      size: editor.getAttributes('textStyle').fontSize ?? '',
      bold: editor.isActive('bold'),
      italic: editor.isActive('italic'),
      underline: editor.isActive('underline'),
      heading: editor.isActive('heading'),
      bullets: editor.isActive('bulletList'),
      numbers: editor.isActive('orderedList'),
      quote: editor.isActive('blockquote'),
      link: editor.isActive('link'),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });
  const chain = () => editor.chain().focus();
  const select = 'rounded-md border border-gray-600 bg-gray-700 p-1 text-base';

  return (
    <div
      role='toolbar'
      aria-label='Formatting'
      className='sticky top-0 z-10 flex flex-wrap gap-1 rounded-t-lg border-b border-gray-600 bg-gray-800 p-2'
    >
      <select
        aria-label='Font'
        className={select}
        value={state.font}
        onChange={(e) =>
          e.target.value
            ? chain().setFontFamily(e.target.value).run()
            : chain().unsetFontFamily().run()
        }
      >
        {FONTS.map(({ label, value }) => (
          <option
            key={label}
            value={value}
          >
            {label}
          </option>
        ))}
      </select>
      <select
        aria-label='Text size'
        className={select}
        value={state.size}
        onChange={(e) =>
          e.target.value
            ? chain().setFontSize(e.target.value).run()
            : chain().unsetFontSize().run()
        }
      >
        {SIZES.map(({ label, value }) => (
          <option
            key={label}
            value={value}
          >
            {label}
          </option>
        ))}
      </select>
      <ToolbarButton
        label='Bold'
        active={state.bold}
        onClick={() => chain().toggleBold().run()}
      >
        <strong>B</strong>
      </ToolbarButton>
      <ToolbarButton
        label='Italic'
        active={state.italic}
        onClick={() => chain().toggleItalic().run()}
      >
        <em>I</em>
      </ToolbarButton>
      <ToolbarButton
        label='Underline'
        active={state.underline}
        onClick={() => chain().toggleUnderline().run()}
      >
        <u>U</u>
      </ToolbarButton>
      <ToolbarButton
        label='Heading'
        active={state.heading}
        onClick={() => chain().toggleHeading({ level: 2 }).run()}
      >
        Heading
      </ToolbarButton>
      <ToolbarButton
        label='Bulleted list'
        active={state.bullets}
        onClick={() => chain().toggleBulletList().run()}
      >
        • List
      </ToolbarButton>
      <ToolbarButton
        label='Numbered list'
        active={state.numbers}
        onClick={() => chain().toggleOrderedList().run()}
      >
        1. List
      </ToolbarButton>
      <ToolbarButton
        label='Quote'
        active={state.quote}
        onClick={() => chain().toggleBlockquote().run()}
      >
        “ ”
      </ToolbarButton>
      <ToolbarButton
        label='Link'
        active={state.link}
        onClick={() => setLink(editor)}
      >
        Link
      </ToolbarButton>
      <ToolbarButton
        label='Undo'
        disabled={!state.canUndo}
        onClick={() => chain().undo().run()}
      >
        ↶
      </ToolbarButton>
      <ToolbarButton
        label='Redo'
        disabled={!state.canRedo}
        onClick={() => chain().redo().run()}
      >
        ↷
      </ToolbarButton>
    </div>
  );
}

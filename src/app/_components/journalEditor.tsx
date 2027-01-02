'use client';

import { EditorContent, useEditor } from '@tiptap/react';
import { Button } from 'flowbite-react';
import { useCallback, useEffect, useState, useTransition } from 'react';

import {
  clearBackup,
  readBackup,
  writeBackup,
  type EntryBackup,
} from '@/app/_lib/entryBackup';
import { JOURNAL_BUCKET, journalImageUrl } from '@/app/_lib/journal';
import { saveEntry, type EntryInput } from '@/app/_lib/journalActions';
import { journalExtensions } from '@/app/_lib/journalExtensions';
import { editEntryPath } from '@/app/_lib/links';
import { keepListedStyles } from '@/app/_lib/pastedStyles';
import { removeUpload, uploadPhoto } from '@/app/_lib/uploads';
import { darkInputStyle } from '@/app/styles/formStyles';
import { customTheme } from '@/app/styles/themes';
import type { JournalEntry } from '@/app/types';
import { supabase } from '@/app/utils/supabase/client';
import JournalToolbar from './journalToolbar';
import { useUnsavedWarning } from '@/app/hooks/useUnsavedWarning';

interface JournalEditorProps {
  entry?: JournalEntry;
}

export default function JournalEditor({ entry }: JournalEditorProps) {
  const [id, setId] = useState(entry?.id);
  const [title, setTitle] = useState(entry?.title ?? '');
  const [imageAlt, setImageAlt] = useState(entry?.image_alt ?? '');
  const [image, setImage] = useState<EntryInput['image']>(
    entry?.image_path
      ? {
          path: entry.image_path,
          width: entry.image_width!,
          height: entry.image_height!,
        }
      : null
  );
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [published, setPublished] = useState(!!entry?.published_at);
  const [unsaved, setUnsaved] = useState(false);
  const [message, setMessage] = useState('');
  const [isPending, startTransition] = useTransition();
  const [restored, setRestored] = useState(false);

  const forget = useCallback(() => clearBackup(id), [id]);
  useUnsavedWarning(unsaved, forget);

  const editor = useEditor({
    extensions: journalExtensions,
    content: entry?.content,
    // The page is also rendered on the server, where there is no document
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'journal-content min-h-60 p-4 outline-none',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': 'Entry text',
      },
      transformPastedHTML: keepListedStyles,
    },
    onUpdate: () => setUnsaved(true),
  });

  // Anything typed during a save would be marked as saved without being sent
  useEffect(() => {
    editor?.setEditable(!isPending, false);
  }, [editor, isPending]);

  const show = useCallback(
    (backup: EntryBackup) => {
      setTitle(backup.title);
      setImageAlt(backup.imageAlt);
      editor?.commands.setContent(backup.content, { emitUpdate: false });
    },
    [editor]
  );

  // Brings back writing that was left without being saved
  useEffect(() => {
    if (!editor) return;
    const backup = readBackup(entry?.id);
    if (!backup) return;
    show(backup);
    setUnsaved(true);
    setRestored(true);
  }, [editor, entry?.id, show]);

  useEffect(() => {
    if (!editor || !unsaved) return;
    const keep = () =>
      writeBackup(id, { title, imageAlt, content: editor.getJSON() });
    keep();
    editor.on('update', keep);
    return () => {
      editor.off('update', keep);
    };
  }, [editor, unsaved, id, title, imageAlt]);

  const discard = () => {
    clearBackup(id);
    show({
      title: entry?.title ?? '',
      imageAlt: entry?.image_alt ?? '',
      content: entry?.content ?? { type: 'doc', content: [] },
    });
    setFile(null);
    setUnsaved(false);
    setRestored(false);
  };

  useEffect(() => {
    if (!file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const picture =
    preview || (image ? journalImageUrl(supabase, image.path) : '');

  // Returns what to tell the artist
  async function save(publish: boolean) {
    let next = image;
    let uploaded = '';

    if (file) {
      const upload = await uploadPhoto(supabase, JOURNAL_BUCKET, file);
      if ('error' in upload) return upload.error;
      uploaded = upload.path;
      next = upload;
    }

    const result = await saveEntry({
      id,
      title,
      imageAlt,
      publish,
      image: next,
      // Server actions only take plain objects, which the editor's are not
      content: JSON.parse(JSON.stringify(editor!.getJSON())),
    });
    if (result.error) {
      if (uploaded) await removeUpload(supabase, JOURNAL_BUCKET, uploaded);
      return result.error;
    }

    clearBackup(id);
    setRestored(false);
    if (id === undefined) {
      setId(result.id);
      // Reloading now opens this entry instead of an empty form
      window.history.replaceState(null, '', editEntryPath(result.id!));
    }
    setImage(next);
    setFile(null);
    setPublished(publish);
    setUnsaved(false);
    if (publish) return published ? 'Changes published.' : 'Published.';
    return published ? 'Moved back to drafts.' : 'Draft saved.';
  }

  const submit = (publish: boolean) => {
    setMessage('');
    startTransition(async () => {
      try {
        setMessage(await save(publish));
      } catch {
        // The save may have gone through before the connection dropped
        setMessage(
          'Something went wrong. Check the journal list in another tab before trying again.'
        );
      }
    });
  };

  const change = (set: (value: string) => void) => (value: string) => {
    set(value);
    setUnsaved(true);
  };

  const buttonProps = {
    color: 'alternative',
    theme: customTheme.button,
    pill: true,
    disabled: isPending || !editor,
  } as const;

  return (
    <div className='space-y-4 rounded-lg bg-black/60 p-4'>
      <p className='text-sm text-gray-300'>
        {published ? 'Published: visitors can see this.' : 'Draft'}
      </p>

      {restored && (
        <p className='rounded-lg border border-gray-600 p-3'>
          Your unsaved changes were brought back. A new picture needs choosing
          again.{' '}
          <button
            type='button'
            disabled={isPending}
            onClick={discard}
            className='underline hover:cursor-pointer'
          >
            Discard them
          </button>
        </p>
      )}

      <label className='block'>
        <span className='mb-2 block font-medium'>Title</span>
        <input
          value={title}
          disabled={isPending}
          onChange={(e) => change(setTitle)(e.target.value)}
          className={darkInputStyle}
        />
      </label>

      <label className='block'>
        <span className='mb-2 block font-medium'>Picture</span>
        {picture && (
          // A plain img: the preview of a new file only exists in this browser
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={picture}
            alt=''
            className='mb-2 max-h-60 rounded-lg'
          />
        )}
        <input
          type='file'
          disabled={isPending}
          accept='image/jpeg,image/png,image/webp'
          className={`${darkInputStyle} cursor-pointer`}
          // Clears the chosen file's name once it is saved
          key={image?.path}
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setUnsaved(true);
          }}
        />
      </label>

      <label className='block'>
        <span className='mb-2 block font-medium'>Picture description</span>
        <input
          value={imageAlt}
          disabled={isPending}
          onChange={(e) => change(setImageAlt)(e.target.value)}
          className={darkInputStyle}
          placeholder='Painting of a red fox asleep in snow'
        />
        <span className='mt-1 block text-sm text-gray-300'>
          Say what is in the picture. Screen readers and search engines use it.
        </span>
      </label>

      <div className='rounded-lg border border-gray-600'>
        {/* Its buttons would still change the text while it is being saved */}
        <fieldset
          disabled={isPending}
          className='contents'
        >
          {editor && <JournalToolbar editor={editor} />}
        </fieldset>
        <EditorContent editor={editor} />
      </div>

      <div className='flex flex-wrap gap-2'>
        <Button
          {...buttonProps}
          onClick={() => submit(true)}
        >
          {published ? 'Publish changes' : 'Publish'}
        </Button>
        <Button
          {...buttonProps}
          onClick={() => submit(false)}
        >
          {published ? 'Unpublish' : 'Save draft'}
        </Button>
      </div>
      <p role='status'>{isPending ? 'Saving…' : message}</p>
    </div>
  );
}

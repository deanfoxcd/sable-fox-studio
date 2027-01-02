'use server';

import { getSchema, type JSONContent } from '@tiptap/core';
import { revalidatePath } from 'next/cache';

import { adminClient } from '@/app/utils/supabase/adminClient';
import { JOURNAL_BUCKET } from './journal';
import { journalExtensions } from './journalExtensions';
import { firstFreeSlug, slugify } from './slug';
import { isValidUpload, removeUpload, type Upload } from './uploads';

type Result = { error?: string };

export type EntryInput = {
  // Absent for a new entry
  id?: number;
  title: string;
  content: JSONContent;
  image: Upload | null;
  imageAlt: string;
  publish: boolean;
};

const schema = getSchema(journalExtensions);

// Null for a document the public page could not render
function readDocument(content: JSONContent) {
  try {
    const doc = schema.nodeFromJSON(content);
    doc.check();
    return doc.type === schema.topNodeType ? doc : null;
  } catch {
    return null;
  }
}

function refresh() {
  revalidatePath('/journal');
  // Every entry page, which also covers one that was just unpublished or deleted
  revalidatePath('/journal/[slug]', 'page');
  revalidatePath('/admin/journal');
}

export async function saveEntry(
  input: EntryInput
): Promise<Result & { id?: number }> {
  const supabase = await adminClient();
  const failed = { error: 'Could not save the entry. Please try again.' };
  const { id, image, publish } = input;

  const title = input.title.trim();
  if (!title) return { error: 'Add a title.' };

  const doc = readDocument(input.content);
  if (!doc) return failed;

  if (image && !isValidUpload(image))
    return { error: 'That upload was not valid. Please try again.' };

  const imageAlt = input.imageAlt.trim();
  if (publish) {
    if (!image) return { error: 'Add a picture before publishing.' };
    if (!imageAlt) return { error: 'Describe the picture before publishing.' };
    if (!doc.textContent.trim())
      return { error: 'Write something before publishing.' };
  }

  let before: {
    image_path: string | null;
    published_at: string | null;
    slug: string | null;
  } | null = null;
  if (id !== undefined) {
    const { data, error } = await supabase
      .from('journal_entries')
      .select('image_path, published_at, slug')
      .eq('id', id)
      .maybeSingle();
    if (error) return failed;
    if (!data) return { error: 'That entry no longer exists.' };
    before = data;
  }

  // Kept once given, so a shared link survives a new title or a spell as a draft
  let slug = before?.slug ?? null;
  if (publish && !slug) {
    const base = slugify(title);
    const { data, error } = await supabase
      .from('journal_entries')
      .select('slug')
      // Slugs hold no % or _, which would be wildcards here
      .like('slug', `${base}%`);
    if (error) return failed;
    slug = firstFreeSlug(
      base,
      data.map((row) => row.slug as string)
    );
  }

  const values = {
    slug,
    title,
    content: input.content,
    image_path: image?.path ?? null,
    image_width: image?.width ?? null,
    image_height: image?.height ?? null,
    image_alt: imageAlt,
    published_at: publish
      ? (before?.published_at ?? new Date().toISOString())
      : null,
  };

  let savedId = id;
  if (savedId === undefined) {
    const { data, error } = await supabase
      .from('journal_entries')
      .insert(values)
      .select('id')
      .single();
    if (error) return failed;
    savedId = data.id as number;
  } else {
    const { error } = await supabase
      .from('journal_entries')
      .update(values)
      .eq('id', savedId);
    if (error) return failed;
  }

  const oldPath = before?.image_path;
  // The entry no longer shows it, so a leftover file is not an error
  if (oldPath && oldPath !== values.image_path)
    await removeUpload(supabase, JOURNAL_BUCKET, oldPath);

  refresh();
  return { id: savedId };
}

export async function deleteEntry(id: number): Promise<Result> {
  const supabase = await adminClient();

  const { data, error } = await supabase
    .from('journal_entries')
    .delete()
    .eq('id', id)
    .select('image_path');
  if (error) return { error: 'Could not delete the entry.' };

  const path = data[0]?.image_path;
  // The entry is already gone from the site, so a leftover file is not an error
  if (path) await removeUpload(supabase, JOURNAL_BUCKET, path);

  refresh();
  return {};
}

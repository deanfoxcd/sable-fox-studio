import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { JournalEntry, PublishedEntry } from '@/app/types';

export const JOURNAL_BUCKET = 'journal';

// An empty value is the site's own font and size
export const FONTS = [
  { label: 'Cormorant', value: '' },
  { label: 'Lora', value: 'var(--font-lora)' },
  { label: 'Lato', value: 'var(--font-lato)' },
  { label: 'Handwritten', value: 'var(--font-caveat)' },
];

export const SIZES = [
  { label: 'Small', value: '0.85em' },
  { label: 'Normal', value: '' },
  { label: 'Large', value: '1.35em' },
];

const COLUMNS =
  'id, title, content, image_path, image_alt, image_width, image_height, published_at, slug';

// No cookies, so public pages can be built once and served to everyone
export function publicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_KEY!
  );
}

export function journalImageUrl(supabase: SupabaseClient, path: string) {
  return supabase.storage.from(JOURNAL_BUCKET).getPublicUrl(path).data
    .publicUrl;
}

// Each of these throws on failure, which keeps the last good page up rather
// than caching an empty one

export async function getPublishedEntries(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from('journal_entries')
    .select(COLUMNS)
    .not('published_at', 'is', null)
    .order('published_at', { ascending: false })
    .order('id', { ascending: false });
  if (error) throw new Error(error.message);

  return data as PublishedEntry[];
}

export async function getAllEntries(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from('journal_entries')
    .select(COLUMNS)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false });
  if (error) throw new Error(error.message);

  return data as JournalEntry[];
}

export async function getPublishedEntry(
  supabase: SupabaseClient,
  slug: string
) {
  const { data, error } = await supabase
    .from('journal_entries')
    .select(COLUMNS)
    .eq('slug', slug)
    .not('published_at', 'is', null)
    .maybeSingle();
  if (error) throw new Error(error.message);

  return data as PublishedEntry | null;
}

// Drafts come back only to a signed-in admin: row security hides them otherwise
export async function getEntry(supabase: SupabaseClient, id: string) {
  if (!/^\d{1,15}$/.test(id)) return null;

  const { data, error } = await supabase
    .from('journal_entries')
    .select(COLUMNS)
    .eq('id', Number(id))
    .maybeSingle();
  if (error) throw new Error(error.message);

  return data as JournalEntry | null;
}

// Where the studio is, so an evening entry is not dated the next day
const TIME_ZONE = 'America/New_York';

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    dateStyle: 'long',
    timeZone: TIME_ZONE,
  });
}

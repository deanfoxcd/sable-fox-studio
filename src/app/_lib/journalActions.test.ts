import { beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteEntry, saveEntry } from './journalActions';

type User = { app_metadata: Record<string, unknown> } | null;
type Row = {
  image_path: string | null;
  published_at: string | null;
  slug?: string | null;
};

let user: User;
let row: Row | null;
let writes: unknown[][];
let revalidated: string[];
let writeError: { message: string } | null;
let taken: string[];

vi.mock('next/cache', () => ({
  revalidatePath: (path: string) => revalidated.push(path),
}));
vi.mock('next/navigation', () => ({
  // The real redirect stops the action by throwing
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));
vi.mock('@/app/utils/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user }, error: null }) },
    storage: {
      from: () => ({
        remove: async (paths: string[]) => {
          writes.push(['remove', ...paths]);
          return { error: null };
        },
      }),
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: row, error: null }),
        }),
        like: async () => ({
          data: taken.map((slug) => ({ slug })),
          error: null,
        }),
      }),
      insert: (values: unknown) => ({
        select: () => ({
          single: async () => {
            writes.push(['insert', values]);
            return { data: { id: 7 }, error: writeError };
          },
        }),
      }),
      update: (values: unknown) => ({
        eq: async (_column: string, id: number) => {
          writes.push(['update', id, values]);
          return { error: writeError };
        },
      }),
      delete: () => ({
        eq: (_column: string, id: number) => ({
          select: async () => {
            writes.push(['delete', id]);
            return { data: row ? [row] : [], error: writeError };
          },
        }),
      }),
    }),
  }),
}));

const admin = { app_metadata: { role: 'admin' } };
const oldPath = '11111111-1111-1111-1111-111111111111.jpg';
const newPath = '22222222-2222-2222-2222-222222222222.jpg';
const text = (words: string) => ({
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text: words }] }],
});
const emptyDoc = { type: 'doc', content: [{ type: 'paragraph' }] };
const entry = {
  title: ' Snow day ',
  content: text('The foxes are out.'),
  image: { path: newPath, width: 800, height: 600 },
  imageAlt: ' A fox in snow ',
  publish: true,
};

beforeEach(() => {
  user = admin;
  row = null;
  writes = [];
  revalidated = [];
  writeError = null;
  taken = [];
});

const written = () => writes[0].at(-1) as Record<string, unknown>;

describe('saveEntry', () => {
  it('turns away anyone who is not an admin', async () => {
    user = { app_metadata: {} };
    await expect(saveEntry(entry)).rejects.toThrow('redirect:/login');
    expect(writes).toEqual([]);
  });

  it('publishes a new entry and refreshes its pages', async () => {
    expect(await saveEntry(entry)).toEqual({ id: 7 });
    expect(written()).toMatchObject({
      title: 'Snow day',
      image_path: newPath,
      image_alt: 'A fox in snow',
      image_width: 800,
      image_height: 600,
    });
    expect(written().published_at).toEqual(expect.any(String));
    expect(revalidated).toEqual([
      '/journal',
      '/journal/[slug]',
      '/admin/journal',
    ]);
  });

  it('saves a draft with no picture and no text', async () => {
    const result = await saveEntry({
      title: 'Idea',
      content: emptyDoc,
      image: null,
      imageAlt: '',
      publish: false,
    });
    expect(result).toEqual({ id: 7 });
    expect(written()).toMatchObject({
      image_path: null,
      published_at: null,
    });
  });

  it.each([
    ['a title', { title: '  ' }],
    ['a picture', { image: null }],
    ['a picture description', { imageAlt: ' ' }],
    ['some text', { content: emptyDoc }],
    [
      'a known document',
      { content: { type: 'doc', content: [{ type: 'x' }] } },
    ],
    ['an upload path', { image: { path: '../a.jpg', width: 1, height: 1 } }],
    ['a whole size', { image: { path: newPath, width: 0, height: 1 } }],
  ])('will not publish without %s', async (_what, change) => {
    const result = await saveEntry({ ...entry, ...change });
    expect(result.error).toBeTruthy();
    expect(writes).toEqual([]);
  });

  it('keeps the first publish date and removes a replaced picture', async () => {
    row = { image_path: oldPath, published_at: '2026-01-01T00:00:00Z' };
    expect(await saveEntry({ ...entry, id: 3 })).toEqual({ id: 3 });
    expect(written().published_at).toBe('2026-01-01T00:00:00Z');
    expect(writes[1]).toEqual(['remove', oldPath]);
  });

  it('moves a published entry back to draft', async () => {
    row = { image_path: newPath, published_at: '2026-01-01T00:00:00Z' };
    await saveEntry({ ...entry, id: 3, publish: false });
    expect(written().published_at).toBeNull();
    expect(writes).toHaveLength(1);
  });

  it('names the address after the title when first published', async () => {
    taken = ['snow-day'];
    await saveEntry(entry);
    expect(written().slug).toBe('snow-day-2');
  });

  it('keeps the address when the title changes', async () => {
    row = { image_path: newPath, published_at: null, slug: 'first-name' };
    await saveEntry({ ...entry, id: 3 });
    expect(written().slug).toBe('first-name');
  });

  it('gives a draft no address yet', async () => {
    await saveEntry({ ...entry, publish: false });
    expect(written().slug).toBeNull();
  });

  it('keeps the old picture when the save fails', async () => {
    row = { image_path: oldPath, published_at: null };
    writeError = { message: 'nope' };
    const result = await saveEntry({ ...entry, id: 3 });
    expect(result.error).toBeTruthy();
    expect(writes).toHaveLength(1);
  });

  it('says so when the entry is gone', async () => {
    const result = await saveEntry({ ...entry, id: 3 });
    expect(result.error).toBeTruthy();
    expect(writes).toEqual([]);
  });
});

describe('deleteEntry', () => {
  it('turns away anyone who is not an admin', async () => {
    user = null;
    await expect(deleteEntry(3)).rejects.toThrow('redirect:/login');
    expect(writes).toEqual([]);
  });

  it('removes the entry and its picture', async () => {
    row = { image_path: oldPath, published_at: null };
    expect(await deleteEntry(3)).toEqual({});
    expect(writes).toEqual([
      ['delete', 3],
      ['remove', oldPath],
    ]);
    expect(revalidated).toContain('/journal/[slug]');
  });

  it('reports a failed delete', async () => {
    writeError = { message: 'nope' };
    expect((await deleteEntry(3)).error).toBeTruthy();
  });
});

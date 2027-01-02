import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addPortfolioImage,
  deletePortfolioImage,
  movePortfolioImage,
  updatePortfolioAlt,
} from './portfolioActions';

type User = { app_metadata: Record<string, unknown> } | null;
type Row = { id: number; position: number; storage_path: string | null };

let user: User;
let rows: Row[];
let writes: unknown[][];

vi.mock('next/cache', () => ({ revalidatePath: () => {} }));
vi.mock('next/navigation', () => ({
  // The real redirect stops the action by throwing
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));
vi.mock('@/app/utils/supabase/server', () => ({
  createClient: async () => {
    const done = { error: null };

    return {
      auth: { getUser: async () => ({ data: { user }, error: null }) },
      storage: {
        from: () => ({
          getPublicUrl: (path: string) => ({
            data: { publicUrl: `https://img/${path}` },
          }),
          remove: async (paths: string[]) => {
            writes.push(['remove', ...paths]);
            return done;
          },
        }),
      },
      from: () => ({
        select: () => ({
          order: () => ({
            order: async () => ({
              data: [...rows].sort(
                (a, b) => a.position - b.position || a.id - b.id
              ),
              error: null,
            }),
          }),
        }),
        insert: async (row: unknown) => {
          writes.push(['insert', row]);
          return done;
        },
        update: (values: unknown) => ({
          eq: async (_column: string, id: number) => {
            writes.push(['update', id, values]);
            return done;
          },
        }),
        delete: () => ({
          eq: (_column: string, id: number) => ({
            select: async () => {
              writes.push(['delete', id]);
              return { data: rows.filter((r) => r.id === id), error: null };
            },
          }),
        }),
      }),
    };
  },
}));

const upload = {
  path: '0b9f6c1e-1111-4222-8333-944445555666.jpg',
  alt: '  A fox  ',
  width: 800,
  height: 600,
};

const actions = {
  addPortfolioImage: () => addPortfolioImage(upload),
  updatePortfolioAlt: () => updatePortfolioAlt(1, 'A fox'),
  movePortfolioImage: () => movePortfolioImage(2, 'earlier'),
  deletePortfolioImage: () => deletePortfolioImage(1),
};

const admin = { app_metadata: { role: 'admin' } };

beforeEach(() => {
  user = admin;
  writes = [];
  rows = [
    { id: 1, position: 1, storage_path: null },
    { id: 2, position: 2, storage_path: 'two.jpg' },
  ];
});

describe.each(Object.entries(actions))('%s', (_name, run) => {
  it.each([
    ['a signed-out visitor', null],
    ['an account that is not an admin', { app_metadata: {} }],
  ])('sends %s to log in without writing', async (_who, account) => {
    user = account;

    await expect(run()).rejects.toThrow('redirect:/login');
    expect(writes).toEqual([]);
  });
});

describe('addPortfolioImage', () => {
  it('puts the new piece first', async () => {
    expect(await addPortfolioImage(upload)).toEqual({});
    expect(writes).toEqual([
      [
        'insert',
        {
          image_url: `https://img/${upload.path}`,
          storage_path: upload.path,
          alt: 'A fox',
          width: 800,
          height: 600,
          position: 0,
        },
      ],
    ]);
  });

  it.each([
    ['a blank description', { alt: '   ' }],
    ['a path it did not generate', { path: '../secret.jpg' }],
    ['a size that is not a whole number', { width: 0.5 }],
  ])('rejects %s', async (_what, change) => {
    const result = await addPortfolioImage({ ...upload, ...change });

    expect(result.error).toBeTruthy();
    expect(writes).toEqual([]);
  });
});

describe('updatePortfolioAlt', () => {
  it('rejects a blank description', async () => {
    expect((await updatePortfolioAlt(1, ' ')).error).toBeTruthy();
    expect(writes).toEqual([]);
  });
});

describe('movePortfolioImage', () => {
  it('swaps a piece with its neighbour', async () => {
    await movePortfolioImage(2, 'earlier');

    expect(writes).toEqual([
      ['update', 2, { position: 1 }],
      ['update', 1, { position: 2 }],
    ]);
  });

  it('separates two pieces that ended up with the same position', async () => {
    rows = rows.map((row) => ({ ...row, position: 1 }));

    await movePortfolioImage(2, 'earlier');

    expect(writes).toEqual([['update', 1, { position: 2 }]]);
  });

  it('leaves the first piece where it is', async () => {
    await movePortfolioImage(1, 'earlier');

    expect(writes).toEqual([]);
  });
});

describe('deletePortfolioImage', () => {
  it('removes the stored file with the row', async () => {
    await deletePortfolioImage(2);

    expect(writes).toEqual([
      ['delete', 2],
      ['remove', 'two.jpg'],
    ]);
  });

  it('only removes the row for artwork kept in the repo', async () => {
    await deletePortfolioImage(1);

    expect(writes).toEqual([['delete', 1]]);
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addProduct, deleteProduct, updateProduct } from './productActions';

type User = { app_metadata: Record<string, unknown> } | null;

let user: User;
let writes: string[];

vi.mock('next/cache', () => ({ revalidatePath: () => {} }));
vi.mock('next/navigation', () => ({
  // The real redirect stops the action by throwing
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));
vi.mock('../utils/supabase/server', () => ({
  createClient: async () => {
    const write = (name: string) => {
      writes.push(name);
      const result = Promise.resolve({ error: null });
      return Object.assign(result, {
        eq: () => Object.assign(result, { select: () => result }),
      });
    };

    return {
      auth: { getUser: async () => ({ data: { user }, error: null }) },
      storage: {
        from: () => ({
          upload: () => write('upload'),
          getPublicUrl: () => ({ data: { publicUrl: 'https://img' } }),
        }),
      },
      from: () => ({
        insert: () => write('insert'),
        update: () => write('update'),
        delete: () => write('delete'),
      }),
    };
  },
}));

const product = { id: '1', name: 'Fox', price: 10, description: 'A fox' };

const actions = {
  addProduct: () =>
    addProduct({ ...product, file: new File([''], 'fox.jpg') }),
  updateProduct: () =>
    updateProduct(1, { ...product, imageUrl: 'https://img' }),
  deleteProduct: () => deleteProduct(1),
};

beforeEach(() => {
  writes = [];
});

describe.each(Object.entries(actions))('%s', (_name, run) => {
  it('sends a signed-out visitor to log in without writing', async () => {
    user = null;

    await expect(run()).rejects.toThrow('redirect:/login');
    expect(writes).toEqual([]);
  });

  it('turns away a signed-in account that is not an admin', async () => {
    user = { app_metadata: {} };

    await expect(run()).rejects.toThrow('redirect:/login');
    expect(writes).toEqual([]);
  });

  it('lets an admin through', async () => {
    user = { app_metadata: { role: 'admin' } };

    await expect(run()).rejects.toThrow('redirect:/admin/products');
    expect(writes).not.toEqual([]);
  });
});

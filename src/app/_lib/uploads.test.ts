import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { isValidUpload, uploadPhoto } from './uploads';

const resizeImage = vi.fn();
vi.mock('./resizeImage', () => ({ resizeImage: () => resizeImage() }));

const sent: string[] = [];
const storage = (error: { message: string } | null) =>
  ({
    storage: {
      from: () => ({
        upload: async (path: string) => {
          sent.push(path);
          return { error };
        },
      }),
    },
  }) as unknown as SupabaseClient;
const file = {} as File;
const photo = { blob: {}, width: 800, height: 600 };

describe('uploadPhoto', () => {
  it('stores the photo under a name the server accepts', async () => {
    resizeImage.mockResolvedValue(photo);
    const result = await uploadPhoto(storage(null), 'journal', file);
    expect(result).toEqual({ path: sent[0], width: 800, height: 600 });
    expect(isValidUpload(result as Parameters<typeof isValidUpload>[0])).toBe(
      true
    );
  });

  it('reports a file it cannot read', async () => {
    resizeImage.mockRejectedValue(new Error('bad'));
    const result = await uploadPhoto(storage(null), 'journal', file);
    expect(result).toHaveProperty('error');
  });

  it('reports a failed upload', async () => {
    resizeImage.mockResolvedValue(photo);
    const result = await uploadPhoto(
      storage({ message: 'no' }),
      'journal',
      file
    );
    expect(result).toHaveProperty('error');
  });
});

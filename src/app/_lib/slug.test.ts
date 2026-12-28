import { describe, expect, it } from 'vitest';

import { firstFreeSlug, slugify } from './slug';

describe('slugify', () => {
  it.each([
    ['First Snow', 'first-snow'],
    ["  The fox's den: part 2! ", 'the-foxs-den-part-2'],
    ['Café in the Forêt', 'cafe-in-the-foret'],
    ['🦊', 'entry'],
    ['word '.repeat(40), 'word-'.repeat(16).slice(0, -1)],
  ])('turns %j into an address', (title, slug) => {
    expect(slugify(title)).toBe(slug);
  });
});

describe('firstFreeSlug', () => {
  it('numbers a name that is already taken', () => {
    expect(firstFreeSlug('snow', [])).toBe('snow');
    expect(firstFreeSlug('snow', ['snowy'])).toBe('snow');
    expect(firstFreeSlug('snow', ['snow', 'snow-2'])).toBe('snow-3');
  });
});

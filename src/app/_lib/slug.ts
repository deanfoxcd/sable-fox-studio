// The name an entry's page gets from its title: /journal/first-snow
export function slugify(title: string) {
  const slug = title
    // Splits accents off their letters, so they can be dropped
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '');

  return slug || 'entry';
}

// first-snow, then first-snow-2, for entries sharing a title
export function firstFreeSlug(base: string, taken: string[]) {
  let slug = base;
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}

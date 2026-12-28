import type { JSONContent } from '@tiptap/core';

// The browser's Back button leaves a page without asking, so unsaved writing is
// also kept in this browser until it is saved or thrown away. A chosen picture
// file cannot be kept.
export type EntryBackup = {
  title: string;
  imageAlt: string;
  content: JSONContent;
};

const key = (id: number | undefined) => `journal-unsaved:${id ?? 'new'}`;

// Storage can be full or switched off, which must not stop the writing
export function readBackup(id: number | undefined): EntryBackup | null {
  try {
    return JSON.parse(localStorage.getItem(key(id)) ?? 'null');
  } catch {
    return null;
  }
}

export function writeBackup(id: number | undefined, backup: EntryBackup) {
  try {
    localStorage.setItem(key(id), JSON.stringify(backup));
  } catch {}
}

export function clearBackup(id: number | undefined) {
  try {
    localStorage.removeItem(key(id));
  } catch {}
}

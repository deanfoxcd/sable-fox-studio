// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import EntryPreview from './entryPreview';

let report: () => void;

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        report = callback;
      }
      observe() {}
      disconnect() {}
    }
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const show = () =>
  render(
    <EntryPreview
      href='/journal/2026-12-27'
      title='Snow day'
    >
      text
    </EntryPreview>
  );

// jsdom does no layout, so the heights are set by hand
function measure(scrollHeight: number) {
  const box = screen.getByText('text').parentElement!;
  Object.defineProperties(box, {
    scrollHeight: { value: scrollHeight, configurable: true },
    clientHeight: { value: 150, configurable: true },
  });
  act(() => report());
}

describe('entry preview', () => {
  it('links to the entry page when there is more to read', () => {
    show();
    measure(400);
    expect(screen.getByRole('link').getAttribute('href')).toBe(
      '/journal/2026-12-27'
    );
  });

  it('has no link when the whole text fits', () => {
    show();
    measure(100);
    expect(screen.queryByRole('link')).toBeNull();
  });

  // The browser can report a size change just after the reader has left
  it('ignores a size change that arrives after it is gone', () => {
    const { unmount } = show();
    unmount();
    expect(() => report()).not.toThrow();
  });
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import BackgroundImage from './backgroundImage';

// Tests have no image loader, so each picture is stood in for by its name
const picture = vi.hoisted(() => (name: string) => ({
  default: {
    src: `/${name}.jpg`,
    width: 10,
    height: 10,
    blurDataURL: 'data:,',
  },
}));
vi.mock('../../../public/images/homepage-bg.jpg', () => picture('home'));
vi.mock('../../../public/images/admin-bg.jpeg', () => picture('shop'));
vi.mock('../../../public/images/product-page copy.jpg', () =>
  picture('product')
);
vi.mock('../../../public/images/portfolio.jpeg', () => picture('portfolio'));
vi.mock('../../../public/images/commissions-bg.jpeg', () =>
  picture('commissions')
);
vi.mock('../../../public/images/journal.jpg', () => picture('journal'));
vi.mock('../../../public/images/inquire.jpeg', () => picture('inquire'));
vi.mock('../../../public/images/black.jpg', () => picture('black'));
vi.mock('next/navigation', () => ({ usePathname: () => '/journal' }));

afterEach(cleanup);

const pictures = (container: HTMLElement) =>
  [...container.querySelectorAll('img')].map(
    (img) =>
      decodeURIComponent(img.getAttribute('src')!).match(/\/(\w+)\.jpg/)![1]
  );

describe('page background', () => {
  it('fetches the other menu backgrounds only once its own has arrived', async () => {
    const { container } = render(<BackgroundImage />);
    expect(pictures(container)).toEqual(['journal']);

    fireEvent.load(container.querySelector('img')!);

    await waitFor(() =>
      expect(pictures(container).sort()).toEqual([
        'home',
        'inquire',
        'journal',
        'portfolio',
        'shop',
      ])
    );
  });
});

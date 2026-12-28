import type { JSONContent } from '@tiptap/core';

export interface Product {
  name: string;
  price: number;
  description: string;
  id?: string;
  // file: File;
  imageUrl: string;
}

export interface CartItem {
  id: string;
  guest_id: string;
  product_id: string;
  quantity: number;
  added_at: string;
}

export interface JournalEntry {
  id: number;
  title: string;
  content: JSONContent;
  image_path: string | null;
  image_alt: string;
  image_width: number | null;
  image_height: number | null;
  // Null while the entry is a draft
  published_at: string | null;
  // Its address. Set when first published, then kept
  slug: string | null;
}

// The database will not publish an entry without a picture
export type PublishedEntry = JournalEntry & {
  published_at: string;
  slug: string;
  image_path: string;
  image_width: number;
  image_height: number;
};

export interface PortfolioImage {
  id: number;
  image_url: string;
  alt: string;
  width: number;
  height: number;
}

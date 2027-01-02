import type { Metadata } from 'next';
import { ThemeModeScript } from 'flowbite-react';
import { Caveat, Cormorant_Garamond, Lato, Lora } from 'next/font/google';

import './globals.css';
import { siteUrl } from '@/app/_lib/site';
import BackgroundImage from '@/app/_components/backgroundImg';
import FloatingCartWrapper from '@/app/_components/floatingCartWrapper';
import Header from '@/app/_components/header';
import Navbar from '@/app/_components/navbar';
import QueryProviderWrapper from '@/app/providers/queryProvider';
import FooterComponent from '@/app/_components/footer';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});

interface RootLayoutProps {
  children: React.ReactNode;
}

// The other fonts a journal entry can use. Not preloaded: most pages have none
const lora = Lora({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-lora',
  preload: false,
});
const lato = Lato({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-lato',
  preload: false,
});
const caveat = Caveat({
  subsets: ['latin'],
  variable: '--font-caveat',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Sable Fox Studio', template: '%s | Sable Fox Studio' },
  description:
    'Nostalgic fine art by Isabelle Fox that honors the beauty of nature.',
  // Each page's own title and description fill in the rest of its preview
  openGraph: { siteName: 'Sable Fox Studio', type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <QueryProviderWrapper>
      <html
        lang='en'
        className={`${lora.variable} ${lato.variable} ${caveat.variable}`}
        suppressHydrationWarning
      >
        <head>
          <ThemeModeScript />
          <meta
            name='viewport'
            content='width=device-width, initial-scale=1'
          />
        </head>
        <body
          className={`${cormorant.className} antialiased min-h-screen flex flex-col`}
        >
          <div>
            <BackgroundImage />
            <Header />
            <Navbar />
            <FloatingCartWrapper />
          </div>
          <main className='flex-1'>{children}</main>
          <FooterComponent />
        </body>
      </html>
    </QueryProviderWrapper>
  );
}

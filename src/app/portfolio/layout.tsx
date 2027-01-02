import type { Metadata } from 'next';

// The page is a client component, which cannot export metadata
export const metadata: Metadata = {
  title: 'Portfolio',
  description:
    'Paintings and drawings of dogs, foxes and other animals by Isabelle Fox of Sable Fox Studio.',
};

interface PortfolioLayoutProps {
  children: React.ReactNode;
}

export default function PortfolioLayout({ children }: PortfolioLayoutProps) {
  return children;
}

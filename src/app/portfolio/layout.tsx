import type { Metadata } from 'next';

interface PortfolioLayoutProps {
  children: React.ReactNode;
}

// The page is a client component, which cannot export metadata
export const metadata: Metadata = {
  title: 'Portfolio',
  description:
    'Paintings and drawings of dogs, foxes and other animals by Isabelle Fox of Sable Fox Studio.',
};

export default function PortfolioLayout({ children }: PortfolioLayoutProps) {
  return children;
}

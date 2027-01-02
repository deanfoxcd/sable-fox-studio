import type { Metadata } from 'next';
import './globals.css';
import ScrollToJoinSection from '@/app/_components/scrollToJoinSection';
import LandingPage from '@/app/_components/landingPage';

export const metadata: Metadata = {
  description:
    'Nostalgic fine art by Isabelle Fox that honors the beauty of nature. Explore the portfolio and join the studio newsletter.',
};

export default function Home() {
  return (
    <div className='text-xl items-center justify-items-center '>
      <ScrollToJoinSection role='home'>
        <LandingPage />
      </ScrollToJoinSection>
    </div>
  );
}

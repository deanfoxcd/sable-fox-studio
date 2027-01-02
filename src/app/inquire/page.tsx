import type { Metadata } from 'next';
import Newsletter from '@/app/_components/newsletter';
import ScrollToJoinSection from '@/app/_components/scrollToJoinSection';

export const metadata: Metadata = {
  title: 'Inquire',
  description:
    'Contact Sable Fox Studio about commissions and originals, or join the studio newsletter.',
};

export default function Inquire() {
  return (
    <div>
      <div className='text-xl items-center justify-items-center '>
        <ScrollToJoinSection role='inquire'>
          <Newsletter />
        </ScrollToJoinSection>
      </div>
    </div>
  );
}

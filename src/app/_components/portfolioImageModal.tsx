import Image from 'next/image';

import type { PortfolioImage } from '@/app/types';

interface PortfolioImageModalProps {
  image: PortfolioImage;
  onClose: () => void;
}

export default function PortfolioImageModal({
  image,
  onClose,
}: PortfolioImageModalProps) {
  return (
    <div
      className='fixed inset-0 bg-opacity-90 flex items-center justify-center z-50 backdrop-blur-sm'
      onClick={onClose}
    >
      <Image
        src={image.image_url}
        alt={image.alt}
        width={1200}
        height={Math.round((1200 * image.height) / image.width)}
        style={{
          maxHeight: '90vh',
          maxWidth: '90vw',
          width: 'auto',
          height: 'auto',
          borderRadius: '8px',
          boxShadow: '0 4px 32px rgba(0,0,0,0.1)',
        }}
        // Optionally, priority or quality props
      />
    </div>
  );
}

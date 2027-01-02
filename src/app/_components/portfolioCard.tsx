'use client';

import { Card } from 'flowbite-react';
import Image from 'next/image';

import type { PortfolioImage } from '@/app/types';

interface PortfolioCardProps {
  image: PortfolioImage;
  onImageClick: () => void;
}

export default function PortfolioCard({
  image,
  onImageClick,
}: PortfolioCardProps) {
  return (
    <div className='text-white'>
      <Card className='w-full max-w-[350px] mx-auto flex flex-col justify-between shadow-2xl overflow-hidden !bg-[hsl(56,12%,65%)] border-none p-2'>
        <div className='block w-full h-full'>
          <div className='w-full cursor-pointer'>
            <Image
              src={image.image_url}
              alt={image.alt}
              // The real shape, so the space is held while the picture loads
              width={350}
              height={Math.round((350 * image.height) / image.width)}
              style={{
                objectFit: 'contain',
                objectPosition: 'center',
                width: '100%',
                height: 'auto',
                display: 'block',
              }}
              onClick={onImageClick}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}

'use client';

import { Masonry } from 'masonic';
import PortfolioCard from './portfolioCard';
import { useEffect, useState } from 'react';
import PortfolioImageModal from './portfolioImageModal';
import type { PortfolioImage } from '@/app/types';

interface MasonaryProps {
  images: PortfolioImage[];
}

export default function Masonary({ images }: MasonaryProps) {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedImage, setSelectedImage] = useState<PortfolioImage | null>(
    null
  );
  const [columns, setColumns] = useState<number>(3);

  useEffect(() => {
    const calcColumns = () => {
      const width = window.innerWidth;
      if (width < 640) return 1; // sm-
      if (width < 1024) return 2; // md
      return 3; // lg+
    };
    const update = () => setColumns(calcColumns());
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const onClose = () => {
    setIsModalOpen(false);
    setSelectedImage(null);
  };

  const onImageClick = (image: PortfolioImage) => {
    setIsModalOpen(true);
    setSelectedImage(image);
  };

  return (
    <>
      <Masonry
        items={images}
        columnGutter={24}
        columnCount={columns}
        itemKey={(image) => image.id}
        render={({ data }) => (
          <div
            className='mb-6'
            key={data.id}
            // onClick={() => {
            //   setIsModalOpen(true);
            //   setSelectedImage(data.imageName);
            // }}
          >
            <PortfolioCard
              image={data}
              onImageClick={() => onImageClick(data)}
            />
          </div>
        )}
      />

      {isModalOpen && selectedImage && (
        <PortfolioImageModal
          image={selectedImage}
          onClose={onClose}
        />
      )}
    </>
  );
}

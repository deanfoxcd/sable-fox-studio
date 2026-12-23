'use client';

import { Masonry } from 'masonic';
import PortfolioCard from './portfolioCard';
import { useEffect, useState } from 'react';
import PortfolioImageModal from './portfolioImageModal';

const images = [
  { id: 1, imageName: '/portfolio/charcoal-dog.jpg', alt: 'Charcoal drawing of a hound in profile' },
  { id: 2, imageName: '/portfolio/arctic-fox.jpg', alt: 'Painting of an arctic fox sitting in grass with its eyes closed' },
  { id: 3, imageName: '/portfolio/baby-fox.jpg', alt: 'Painting of a fox cub trotting through a mossy wood with bluebells' },
  { id: 4, imageName: '/portfolio/hunting-dog.jpg', alt: 'Painting of a brown dog holding a pheasant in its mouth' },
  { id: 5, imageName: '/portfolio/hyena.jpg', alt: 'Painting of an African wild dog in dry grass before blue hills' },
  { id: 6, imageName: '/portfolio/two-arctic-foxes.jpg', alt: 'Painting of a white arctic fox and a dark arctic fox in snow' },
  { id: 7, imageName: '/portfolio/two-wolves.jpg', alt: 'Painting of a black wolf and a white wolf among birch trees' },
];

type Artwork = (typeof images)[number];

const Masonary: React.FC = function () {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedImage, setSelectedImage] = useState<Artwork | null>(null);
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

  const onImageClick = (image: Artwork) => {
    setIsModalOpen(true);
    setSelectedImage(image);
  };

  return (
    <>
      <Masonry
        items={images}
        columnGutter={24}
        columnCount={columns}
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
              imageName={data.imageName}
              alt={data.alt}
              onImageClick={() => onImageClick(data)}
            />
          </div>
        )}
      />

      {isModalOpen && selectedImage && (
        <PortfolioImageModal
          imageName={selectedImage.imageName}
          alt={selectedImage.alt}
          onClose={onClose}
        />
      )}
    </>
  );
};

export default Masonary;

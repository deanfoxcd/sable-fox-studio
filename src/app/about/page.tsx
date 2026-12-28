import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Meet Isabelle Fox, the artist behind Sable Fox Studio, based in the foothills of the Smoky Mountains of Tennessee.',
};

const favoriteThings = [
  'The earthy smell of a forest floor.',
  'The squeak of a leather saddle on the back of a horse.',
  'The thrill of having a slobbery tennis ball returned to you by the dog you love.',
  'Coming across a wild animal around the corner and staring into each others’ eyes, transfixed and holding our breath.',
  'Fresh cookies straight out of the oven.',
  'Laughing on the couch under a cozy blanket watching comedies with my husband.',
];

const heading = 'mb-4 text-3xl lg:text-4xl font-medium';
// About 70 characters a line
const prose = 'max-w-[34em] text-xl lg:text-2xl leading-relaxed';

const page: React.FC = function () {
  return (
    <div className='min-h-screen bg-[#C2BFCB] text-[var(--dark-brown)] px-6 py-12 lg:py-20'>
      <div className='mx-auto flex max-w-6xl flex-col gap-20 lg:gap-32'>
        <section className='grid items-center gap-8 md:grid-cols-2 lg:gap-16'>
          <div className='relative aspect-[3/4] w-full max-w-md mx-auto'>
            <Image
              src='/images/about-1.jpeg'
              alt='Isabelle Fox smiling, seated at her desk by lamplight'
              fill
              priority
              className='object-cover rounded-lg'
              sizes='(max-width: 768px) 100vw, 448px'
            />
          </div>
          <div>
            <h2 className='mb-6 text-4xl lg:text-6xl font-light text-balance'>
              Welcome to my little studio!
            </h2>
            <p className={prose}>
              My name is Isabelle Fox, and I am the artist behind Sable Fox
              Studio. I am based in the foothills of the Smoky Mountains of
              Tennessee with my husband Dean, our little Shetland Sheepdog,
              Murphy, and our cat, Bob.
            </p>
          </div>
        </section>

        <section className='mx-auto flex flex-col gap-12'>
          <p className={prose}>
            Growing up I always felt such a deep connection with animals, a love
            that inspired me to capture their essence through pigments on
            tattered paper and soft linen. Surrounded by the Grand Tetons in
            Jackson Hole, Wyoming, my heart felt so free in the peaceful
            seclusion of nature. Every dog walking by on a hike became a new
            friend, and hours were spent poured over any book with a pup or
            ponies running across the pages. My family encouraged my creativity
            through art classes and helping me sell my first portrait of a
            friend’s beagle at the tender age of nine. My childhood was filled
            with countless adventures in the forest, long rides on horseback
            with a devoted dog at my side, and a peace found only in the
            innocent expression of creativity that has marked me forever.
          </p>
          <div>
            <h2 className={heading}>My Home</h2>
            <p className={prose}>
              I’ve made my home here in the lovely mountains of Tennessee,
              surrounded by misty beauty and the seclusion that only a mountain
              valley can bring. My husband is from South Africa, and so half of
              my heart lies in the coastal beauty and lush jungles of Africa
              where my family resides. When I’m not cozy in the studio I love to
              hike with my dog in the Smokies, take photos on film, longboard
              along new paths, meander in antique stores, and rock out at a
              favorite concert.
            </p>
          </div>
        </section>

        <section className='grid items-center gap-8 md:grid-cols-2 lg:gap-16'>
          <div className='relative aspect-[3/2] w-full'>
            <Image
              src='/images/murphy-snow.jpeg'
              alt='Murphy, a Shetland Sheepdog, looking up from the snow'
              fill
              className='object-cover rounded-lg'
              sizes='(max-width: 768px) 100vw, 544px'
            />
          </div>
          <div>
            <h2 className={heading}>My Furry Friends</h2>
            <p className={`${prose} mb-4`}>
              Meet Murphy, my precious little Shetland Sheepdog. With constant
              energy and never-ending games of fetch this pup gets me off the
              couch and out into nature every day. His favorite things include
              lipping every water bowl in sight just for kicks, wearing
              bandannas, going to coffee shops for a pup cup, and joining me on
              a daily walk in the morning mist. I couldn’t ask for a better dog.
            </p>
            <p className={prose}>
              Bob, originally a barn cat for seven years on my family farm, has
              now found his home with us in the lap of luxury. Never have I
              known a cat to be so needy, constantly wanting belly rubs and
              snuggling with us. Every evening he can be found curled up between
              us on the couch while we have our nightly cup of tea. Who knew
              that a cat could be so clingy and cuddly?
            </p>
          </div>
        </section>

        <section className='mx-auto w-full max-w-4xl'>
          <h2 className={`${heading} text-center`}>
            A Few of My Favorite Things
          </h2>
          <ul className='mt-8 grid gap-x-12 text-xl md:grid-cols-2'>
            {favoriteThings.map((thing) => (
              <li
                key={thing}
                className='border-t border-[var(--dark-brown)]/25 py-4 leading-snug text-pretty'
              >
                {thing}
              </li>
            ))}
          </ul>
        </section>

        <section className='mx-auto max-w-4xl text-center'>
          <blockquote className='text-2xl lg:text-4xl italic leading-relaxed'>
            &quot;My art seeks to create a feeling from a familiar past, a
            memory of a gentler time. Honoring the essence of your beloved
            companion brings me immense joy and pride, and I truly believe that
            their life is worthy of remembrance and honor. Valuing the beloved
            bond between us and our animals is what brings my heart to
            life.&quot;
          </blockquote>
          <Link
            href='/inquire'
            className='mt-8 inline-block text-2xl underline underline-offset-4'
          >
            Inquire about a portrait
          </Link>
        </section>
      </div>
    </div>
  );
};

export default page;

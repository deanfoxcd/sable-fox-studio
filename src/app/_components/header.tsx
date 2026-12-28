import Link from 'next/link';

const Header: React.FC = function () {
  return (
    <div className='relative flex items-center justify-center'>
      <h1 className='text-white !text-5xl !mt-8'>
        <Link href='/'>Sable Fox Studio</Link>
      </h1>
    </div>
  );
};

export default Header;

import Link from 'next/link';

import AddProductButton from '@/app/_components/buttonAddProduct';
import LogOutButton from '@/app/_components/logOutButton';
import ProductsListWithModal from '@/app/_components/productsListWithModal';
import { getProducts } from '@/app/_lib/productActions';
import { Product } from '@/app/types';
import { requireAdmin } from '@/app/utils/supabase/admin';
import { createClient } from '@/app/utils/supabase/server';

export default async function PrivateProductsPage() {
  const supabase = await createClient();

  await requireAdmin(supabase);

  const products: Product[] | null = await getProducts();

  return (
    <div className='text-white'>
      <div className='font-bold text-xl md:bg-transparent m-4'>PRODUCTS</div>

      <ProductsListWithModal products={products} />

      <div className='m-4'>
        <AddProductButton />
      </div>
      <div className='m-4'>
        <Link
          href='/admin/portfolio'
          className='underline'
        >
          Manage portfolio
        </Link>
      </div>
      <div className='m-4'>
        <LogOutButton />
      </div>
    </div>
  );
}

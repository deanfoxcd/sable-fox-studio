import AddProductButton from '@/app/_components/addProductButton';
import ProductsListWithModal from '@/app/_components/productsListWithModal';
import { getProducts } from '@/app/_lib/productActions';
import { Product } from '@/app/types';
import { adminClient } from '@/app/utils/supabase/adminClient';

export default async function PrivateProductsPage() {
  await adminClient();

  const products: Product[] | null = await getProducts();

  return (
    <div className='text-white'>
      <div className='font-bold text-xl md:bg-transparent m-4'>PRODUCTS</div>

      <ProductsListWithModal products={products} />

      <div className='m-4'>
        <AddProductButton />
      </div>
    </div>
  );
}

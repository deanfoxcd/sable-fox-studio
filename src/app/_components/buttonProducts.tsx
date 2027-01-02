'use client';

import { Button } from 'flowbite-react';

import { deleteCartItem } from '@/app/_lib/cartActions';
import { getGuestId } from '@/app/_lib/guestId';
import { useAddToCart } from '@/app/hooks/useCart';
import { customTheme } from '@/app/styles/themes';

interface ButtonProductsProps {
  children: string;
  role: string;
  productId: string | undefined;
  onEdit?: () => void;
  onCartUpdate?: (() => void) | undefined;
}

export default function ButtonProducts({
  children,
  role,
  productId,
  onEdit,
  onCartUpdate,
}: ButtonProductsProps) {
  const { mutate: addToCart, isPending } = useAddToCart();

  const handleClick = async () => {
    const guestId = getGuestId();

    if (role === 'admin') {
      if (productId) onEdit?.();
    } else if (role === 'shop' && productId) {
      addToCart({ guestId, productId });
    } else if (role === 'cart' && productId) {
      try {
        await deleteCartItem(productId, guestId);
        onCartUpdate?.();
      } catch (error) {
        console.error(error);
      }
    }
  };

  return (
    <Button
      color='alternative'
      pill
      theme={customTheme.button}
      onClick={handleClick}
      disabled={isPending}
    >
      {children}
    </Button>
  );
}

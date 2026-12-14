import { useEffect } from 'react';

export const productsChanged = () => window.dispatchEvent(new Event('products-changed'));

// Runs load now, and again whenever a product changes anywhere in the app.
export default function useProductsChanged(load) {
  useEffect(() => {
    load();
    window.addEventListener('products-changed', load);
    return () => window.removeEventListener('products-changed', load);
  }, [load]);
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '../lib/types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Check, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const primaryImage = product.productImages && product.productImages.length > 0
    ? product.productImages[0].imageUrl
    : 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60';

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to detail page on button click
    if (!user) {
      router.push('/login');
      return;
    }
    
    setAdding(true);
    setErrorMsg('');
    try {
      await addToCart(product.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to add item to cart');
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="group relative flex flex-col w-full bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm hover:shadow-xl dark:hover:shadow-zinc-950/30 transition-all duration-300">
      
      {/* Product Image Link */}
      <Link href={`/products/${product.id}`} className="relative aspect-square w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 block">
        <img
          src={primaryImage}
          alt={product.name}
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Out of stock overlay */}
        {product.stockQuantity <= 0 && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center">
            <span className="text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 border border-white/30 rounded-full">
              Out of stock
            </span>
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="flex flex-col p-5 flex-1 justify-between gap-4">
        <div className="space-y-1">
          <Link href={`/products/${product.id}`} className="block">
            <h3 className="text-base font-semibold text-zinc-800 dark:text-zinc-100 line-clamp-1 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between mt-auto">
          {/* Price */}
          <div className="flex flex-col">
            <span className="text-xs text-zinc-400">Price</span>
            <span className="text-lg font-bold bg-gradient-to-r from-zinc-900 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
              ${product.price.toFixed(2)}
            </span>
          </div>

          {/* Quick Add Button */}
          {product.stockQuantity > 0 ? (
            <button
              onClick={handleAddToCart}
              disabled={adding}
              className={`p-3 rounded-full transition-all duration-300 ${
                added
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                  : 'bg-purple-600 hover:bg-purple-700 text-white dark:bg-purple-600 dark:hover:bg-purple-700'
              } shadow-md shadow-purple-500/10 active:scale-95 disabled:opacity-50`}
            >
              {adding ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : added ? (
                <Check className="w-5 h-5" />
              ) : (
                <ShoppingCart className="w-5 h-5" />
              )}
            </button>
          ) : (
            <span className="text-xs text-zinc-400 font-semibold italic">Sold Out</span>
          )}
        </div>

        {/* Floating Error Message */}
        {errorMsg && (
          <div className="absolute bottom-2 left-2 right-2 bg-red-500 text-white p-2 rounded-xl text-xs flex items-center gap-1.5 animate-bounce">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">{errorMsg}</span>
          </div>
        )}

      </div>
    </div>
  );
};

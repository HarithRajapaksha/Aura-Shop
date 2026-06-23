'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '../../../lib/api';
import { Product } from '../../../lib/types';
import { Header } from '../../../components/Header';
import { Footer } from '../../../components/Footer';
import { useCart } from '../../../context/CartContext';
import { useAuth } from '../../../context/AuthContext';
import { ChevronLeft, ShoppingCart, Loader2, AlertCircle, Sparkles, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  
  const id = Number(params.id);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    async function loadProduct() {
      if (isNaN(id)) return;
      try {
        const res = await api.getProduct(id);
        if (res.success) {
          setProduct(res.data);
          if (res.data.productImages && res.data.productImages.length > 0) {
            setActiveImage(res.data.productImages[0].imageUrl);
          }
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Product not found');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!product) return;

    setAdding(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await addToCart(product.id, quantity);
      setSuccessMsg(`Added ${quantity} items to your cart!`);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to add item to cart');
      setTimeout(() => setErrorMsg(''), 4000);
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center py-32 gap-3">
          <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
          <p className="text-zinc-500">Retrieving product details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (errorMsg && !product) {
    return (
      <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950">
        <Header />
        <div className="flex-1 max-w-lg w-full mx-auto px-4 py-24 text-center space-y-6">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
          <h2 className="text-2xl font-bold">Error loading product</h2>
          <p className="text-zinc-500">{errorMsg}</p>
          <Link href="/" className="inline-flex items-center gap-2 text-purple-600 hover:underline">
            <ChevronLeft className="w-4 h-4" /> Back to store catalog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Back Link */}
        <div>
          <Link href="/" className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-purple-600 text-sm font-semibold transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to catalog
          </Link>
        </div>

        {/* Product Spec Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200/50 dark:border-zinc-800/50 shadow-xs">
          
          {/* Left Column: Images */}
          <div className="space-y-4">
            <div className="aspect-square w-full rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/30 dark:border-zinc-800">
              <img
                src={activeImage || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60'}
                alt={product.name}
                className="w-full h-full object-cover object-center"
              />
            </div>
            
            {/* Thumbnails */}
            {product.productImages && product.productImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                {product.productImages.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImage(img.imageUrl)}
                    className={`aspect-square w-20 rounded-xl overflow-hidden bg-zinc-50 dark:bg-zinc-800 border-2 transition-all ${
                      activeImage === img.imageUrl ? 'border-purple-600 scale-95' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img.imageUrl} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Spec / Details */}
          <div className="flex flex-col justify-between py-2 space-y-6">
            
            {/* Title / Description */}
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                Featured Product
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50 leading-tight">
                {product.name}
              </h1>
              
              {/* Pricing & Stock Status */}
              <div className="flex items-baseline gap-4 py-2">
                <span className="text-3xl font-extrabold text-purple-600 dark:text-purple-400">
                  ${product.price.toFixed(2)}
                </span>
                <span className={`text-sm font-semibold ${product.stockQuantity > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  {product.stockQuantity > 0 ? `In Stock (${product.stockQuantity} available)` : 'Out of Stock'}
                </span>
              </div>

              <div className="border-t border-zinc-200/50 dark:border-zinc-800/50 pt-4">
                <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Description</h3>
                <p className="text-zinc-600 dark:text-zinc-400 text-base leading-relaxed">
                  {product.description}
                </p>
              </div>
            </div>

            {/* Quantity Selector & Add to Cart */}
            <div className="space-y-6 pt-6 border-t border-zinc-200/50 dark:border-zinc-800/50">
              {product.stockQuantity > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-zinc-400">Quantity</span>
                    <div className="flex items-center border border-zinc-200 dark:border-zinc-800 rounded-full h-11 bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-4 hover:bg-zinc-200 dark:hover:bg-zinc-800 h-full font-bold transition-colors"
                      >
                        -
                      </button>
                      <span className="px-3 font-semibold text-sm w-12 text-center">{quantity}</span>
                      <button
                        onClick={() => setQuantity(Math.min(product.stockQuantity, quantity + 1))}
                        className="px-4 hover:bg-zinc-200 dark:hover:bg-zinc-800 h-full font-bold transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={adding}
                    className="w-full h-14 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-purple-500/10 active:scale-99 transition-all disabled:opacity-50"
                  >
                    {adding ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <ShoppingCart className="w-5 h-5" />
                        Add to Shopping Cart
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <button
                  disabled
                  className="w-full h-14 rounded-2xl bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-1000 font-semibold cursor-not-allowed"
                >
                  Sold Out
                </button>
              )}

              {/* Status messages */}
              {successMsg && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-4 rounded-xl text-sm font-medium animate-pulse">
                  {successMsg}
                </div>
              )}
              {errorMsg && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl text-sm font-medium">
                  {errorMsg}
                </div>
              )}
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 text-center border-t border-zinc-200/50 dark:border-zinc-800/50 pt-6 text-xs text-zinc-400">
              <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-zinc-50/50 dark:bg-zinc-950/20">
                <Truck className="w-5 h-5 text-purple-500" />
                <span className="font-semibold">Free Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-zinc-50/50 dark:bg-zinc-950/20">
                <RefreshCw className="w-5 h-5 text-purple-500" />
                <span className="font-semibold">30-Day Return</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-zinc-50/50 dark:bg-zinc-950/20">
                <ShieldCheck className="w-5 h-5 text-purple-500" />
                <span className="font-semibold">Secured Checkout</span>
              </div>
            </div>

          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
}

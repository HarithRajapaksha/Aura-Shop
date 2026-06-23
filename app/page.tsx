'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ProductCard } from '../components/ProductCard';
import { api } from '../lib/api';
import { Product, Category } from '../lib/types';
import { Search, Loader2, Sparkles, SlidersHorizontal } from 'lucide-react';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [loading, setLoading] = useState(true);

  // Fetch Categories on mount
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.getCategories();
        if (res.success) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    }
    loadCategories();
  }, []);

  // Fetch Products when filters change
  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      try {
        const res = await api.getProducts(selectedCategory || undefined, searchQuery || undefined);
        if (res.success) {
          let items = res.data;
          // Sort items client-side based on sortBy selection
          if (sortBy === 'price-asc') {
            items = [...items].sort((a, b) => a.price - b.price);
          } else if (sortBy === 'price-desc') {
            items = [...items].sort((a, b) => b.price - a.price);
          }
          setProducts(items);
        }
      } catch (err) {
        console.error('Failed to load products', err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, [selectedCategory, searchQuery, sortBy]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950">
      <Header onSearch={handleSearch} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        
        {/* Hero Section */}
        <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-zinc-900 text-white py-16 px-8 sm:px-12 flex flex-col justify-center min-h-[300px] shadow-lg">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-300 via-purple-300 to-pink-400"></div>
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-purple-300 tracking-wider uppercase bg-purple-500/20 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Minimalist Workspace Aesthetics
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Elevate Your Daily <br />
              <span className="bg-gradient-to-r from-pink-400 to-indigo-300 bg-clip-text text-transparent">Digital Craft</span>
            </h1>
            <p className="text-zinc-300 text-base sm:text-lg leading-relaxed max-w-md">
              Discover clean designs, premium ergonomics, and tech gear built to simplify your desk setup.
            </p>
          </div>
        </section>

        {/* Filter & Sort Controls */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-6">
          {/* Categories Horizontal Scroll */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none shrink-0 max-w-full">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 text-sm font-semibold rounded-full border transition-all ${
                selectedCategory === null
                  ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-black shadow-md'
                  : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800'
              }`}
            >
              All Items
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 text-sm font-semibold rounded-full border transition-all whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-black shadow-md'
                    : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search, Sort & Filters Info */}
          <div className="flex items-center gap-3 ml-auto w-full md:w-auto justify-between md:justify-end">
            <div className="flex items-center gap-1.5 text-zinc-400 text-sm">
              <SlidersHorizontal className="w-4 h-4" />
              <span>Sort by</span>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full py-1.5 px-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </section>

        {/* Product Catalog Grid */}
        <section className="min-h-[400px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
              <p className="text-zinc-500 text-sm">Loading amazing products...</p>
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl p-6">
              <Search className="w-12 h-12 text-zinc-400 dark:text-zinc-600 mb-4" />
              <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200">No products found</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs">
                We couldn't find any products matching your filters. Try selecting a different category or adjusting your search term.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setSearchQuery('');
                }}
                className="mt-6 px-5 py-2 text-sm font-semibold bg-purple-600 hover:bg-purple-500 text-white rounded-full transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </section>

      </main>

      <Footer />
    </div>
  );
}

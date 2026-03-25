import { useEffect, useState } from 'react';
import api from '../api';
import { ProductGrid } from '../components/ProductGrid';
import { getSampleProductsByCategory } from '../data/sampleProducts';
import type { Product } from '../types';

export const MenProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('default');
  const [usingSamples, setUsingSamples] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get('/products');
        const mens = (response.data as Product[]).filter((p) => p.category === 'Men');
        if (mens.length === 0) {
          setProducts(getSampleProductsByCategory('Men'));
          setUsingSamples(true);
        } else {
          setProducts(mens);
          setUsingSamples(false);
        }
      } catch {
        setProducts(getSampleProductsByCategory('Men'));
        setUsingSamples(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
    if (sortBy === 'rating-desc') return (b.rating || 4.5) - (a.rating || 4.5);
    return 0;
  });

  if (loading) {
    return (
      <div className="pt-28 text-center text-slate-500">Loading men&apos;s collection…</div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/80">
      <div className="border-b border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4 py-14 text-center text-white">
        <h1 className="mb-3 font-serif text-4xl font-bold tracking-tight md:text-5xl">Men&apos;s collection</h1>
        <p className="mx-auto max-w-2xl text-lg text-slate-300">
          Kurtas, denim, shirts, and tailored layers — curated like leading fashion marketplaces.
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        {usingSamples && (
          <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
            Showing sample products (API returned no men&apos;s items or is offline). Replace with your API data
            when ready.
          </p>
        )}

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-slate-800">
            {products.length} {products.length === 1 ? 'item' : 'items'}
          </h2>
          <label className="sr-only" htmlFor="men-sort">
            Sort products
          </label>
          <select
            id="men-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-200"
          >
            <option value="default">Sort: Recommended</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="rating-desc">Customer rating</option>
          </select>
        </div>

        <ProductGrid products={sortedProducts} />
      </div>
    </div>
  );
};

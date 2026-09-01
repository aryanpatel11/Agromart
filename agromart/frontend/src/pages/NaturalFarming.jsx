import React, { useEffect, useState } from 'react';
import { Leaf } from 'lucide-react';
import { searchProducts } from '../api/products';
import { fetchActiveCategories } from '../api/categories';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function NaturalFarming() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchActiveCategories()
      .then((cats) => {
        const natural = cats.find((c) => c.name === 'Natural Farming');
        if (!natural) {
          setError('The Natural Farming category has not been set up yet.');
          return [];
        }
        return searchProducts({ categoryId: natural.id });
      })
      .then((list) => setProducts(list || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="bg-field-800 bg-rows">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-wheat-400 text-field-900">
            <Leaf size={26} />
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold text-white">Natural Farming</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-field-100">
            A dedicated space for chemical-free, traditional inputs — Jeevamrutha, Beejamrutha,
            Agniastra, Brahmastra and other Zero Budget Natural Farming (ZBNF) preparations, sourced
            directly from the sellers who make them.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        {loading ? (
          <LoadingSpinner label="Loading natural farming products…" />
        ) : error ? (
          <p className="text-center text-sm text-ink/60">{error}</p>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-field-200 bg-white p-10 text-center">
            <p className="font-display text-lg font-semibold text-ink">No natural farming products yet</p>
            <p className="mt-1 text-sm text-ink/60">Check back soon, or list one if you're a seller.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, MapPin, MessageCircle, Search, ShieldCheck, Sprout, Tractor, Wheat } from 'lucide-react';
import { searchProducts } from '../api/products';
import { fetchActiveCategories } from '../api/categories';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORY_ICONS = {
  Seeds: Sprout,
  Tools: Tractor,
  Equipment: Tractor,
  Fertilizers: Wheat,
  'Natural Farming': Leaf,
};

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([searchProducts({}), fetchActiveCategories()])
      .then(([products, cats]) => {
        setFeatured(products.slice(0, 8));
        setCategories(cats);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-field-800">
        <div className="absolute inset-0 bg-rows opacity-30" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-field-700/60 px-3 py-1 text-xs font-medium text-wheat-200">
              <MapPin size={13} /> Built for farmers and sellers across India
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] text-white sm:text-5xl">
              Seeds, tools & inputs — <span className="text-wheat-300">straight from the source.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-field-100">
              AgroMart connects farmers directly with sellers of seeds, tools, equipment and natural
              farming inputs. Search, filter by location and price, see contact details, and chat —
              no middlemen, no order fuss.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/browse"
                className="inline-flex items-center gap-2 rounded-lg bg-wheat-400 px-5 py-3 text-sm font-semibold text-field-900 shadow-sm transition hover:bg-wheat-300"
              >
                <Search size={17} /> Browse products
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-field-500 bg-field-800/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-field-700"
              >
                Sell on AgroMart
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Search, title: 'Search & filter', desc: 'By location, price, category, delivery' },
              { icon: MessageCircle, title: 'Chat directly', desc: 'Talk to buyers or sellers in-app' },
              { icon: Leaf, title: 'Natural farming', desc: 'A dedicated space for organic inputs' },
              { icon: ShieldCheck, title: 'Verified accounts', desc: 'Phone & email verified sellers' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl bg-white/95 p-4 shadow-lg">
                <Icon className="text-field-600" size={22} />
                <h3 className="mt-2 font-display text-sm font-semibold text-ink">{title}</h3>
                <p className="mt-1 text-xs text-ink/60">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-2xl font-semibold text-ink">Shop by category</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
          {categories.map((c) => {
            const Icon = CATEGORY_ICONS[c.name] || Sprout;
            const isNatural = c.name === 'Natural Farming';
            return (
              <Link
                key={c.id}
                to={isNatural ? '/natural-farming' : `/browse?categoryId=${c.id}`}
                className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition hover:-translate-y-0.5 hover:shadow-md ${
                  isNatural ? 'border-field-300 bg-field-50' : 'border-field-100 bg-white'
                }`}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-field-100 text-field-700">
                  <Icon size={20} />
                </span>
                <span className="text-sm font-medium text-ink">{c.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="vein-divider" />
      </div>

      {/* Featured products */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-2xl font-semibold text-ink">Freshly listed</h2>
          <Link to="/browse" className="text-sm font-medium text-field-700 hover:underline">
            View all →
          </Link>
        </div>
        {loading ? (
          <LoadingSpinner label="Loading listings…" />
        ) : featured.length === 0 ? (
          <p className="mt-6 text-sm text-ink/60">No products listed yet. Be the first to sell on AgroMart.</p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="bg-field-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="font-display text-2xl font-semibold text-ink">How AgroMart works</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { title: 'Browse or list', desc: 'Farmers search by crop need, location and price. Sellers list products with photos in minutes.' },
              { title: 'See contact details', desc: 'Every listing shows the seller\'s location and contact info — reach out however suits you.' },
              { title: 'Chat & close the deal', desc: 'Use in-app chat to negotiate and arrange pickup or delivery. We stay out of your transaction.' },
            ].map((s, i) => (
              <div key={s.title} className="rounded-xl border border-field-100 bg-white p-6">
                <span className="font-display text-3xl font-semibold text-wheat-500">0{i + 1}</span>
                <h3 className="mt-3 font-display text-lg font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

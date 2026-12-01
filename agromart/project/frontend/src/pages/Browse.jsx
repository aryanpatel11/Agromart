import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, X } from 'lucide-react';
import { searchProducts } from '../api/products';
import { fetchActiveCategories } from '../api/categories';
import { STATE_NAMES, districtsForState } from '../data/indiaLocations';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_low', label: 'Price: low to high' },
  { value: 'price_high', label: 'Price: high to low' },
  { value: 'name', label: 'Name (A-Z)' },
];

export default function Browse() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [name, setName] = useState(params.get('name') || '');
  const [categoryId, setCategoryId] = useState(params.get('categoryId') || '');
  const [state, setState] = useState(params.get('state') || '');
  const [district, setDistrict] = useState(params.get('district') || '');
  const [deliveryOnly, setDeliveryOnly] = useState(params.get('deliveryAvailable') === 'true');
  const [minPrice, setMinPrice] = useState(params.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') || '');
  const [sort, setSort] = useState(params.get('sort') || 'newest');

  useEffect(() => {
    fetchActiveCategories().then(setCategories);
  }, []);

  useEffect(() => {
    setLoading(true);
    searchProducts({
      name,
      categoryId,
      state,
      district,
      deliveryAvailable: deliveryOnly ? true : undefined,
    })
      .then(setProducts)
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, categoryId, state, district, deliveryOnly]);

  useEffect(() => {
    const next = {};
    if (name) next.name = name;
    if (categoryId) next.categoryId = categoryId;
    if (state) next.state = state;
    if (district) next.district = district;
    if (deliveryOnly) next.deliveryAvailable = 'true';
    if (sort !== 'newest') next.sort = sort;
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, categoryId, state, district, deliveryOnly, sort]);

  const visible = useMemo(() => {
    let list = [...products];
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;
    if (min !== null) list = list.filter((p) => Number(p.pricePerUnit) >= min);
    if (max !== null) list = list.filter((p) => Number(p.pricePerUnit) <= max);

    switch (sort) {
      case 'price_low':
        list.sort((a, b) => Number(a.pricePerUnit) - Number(b.pricePerUnit));
        break;
      case 'price_high':
        list.sort((a, b) => Number(b.pricePerUnit) - Number(a.pricePerUnit));
        break;
      case 'name':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break; // newest already ordered by backend
    }
    return list;
  }, [products, minPrice, maxPrice, sort]);

  function clearFilters() {
    setName('');
    setCategoryId('');
    setState('');
    setDistrict('');
    setDeliveryOnly(false);
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
  }

  const activeFilterCount = [categoryId, state, district, deliveryOnly, minPrice, maxPrice].filter(Boolean).length;

  const inputCls =
    'w-full rounded-lg border border-field-200 bg-white px-3 py-2 text-sm text-ink focus:border-field-500 focus:ring-1 focus:ring-field-500 outline-none';
  const labelCls = 'block text-xs font-semibold uppercase tracking-wide text-field-700 mb-1.5';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-3xl font-semibold text-ink">Browse products</h1>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" size={17} />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Search seeds, tools, tractors…"
            className="w-full rounded-lg border border-field-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-field-500 focus:ring-1 focus:ring-field-500 sm:w-80"
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-[260px_1fr]">
        {/* Filters */}
        <aside className={`${showFilters ? 'block' : 'hidden'} md:block`}>
          <div className="sticky top-20 space-y-5 rounded-xl border border-field-100 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">Filters</h2>
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="text-xs font-medium text-soil-600 hover:underline">
                  Clear all
                </button>
              )}
            </div>

            <div>
              <label className={labelCls}>Category</label>
              <select className={inputCls} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>State</label>
              <select
                className={inputCls}
                value={state}
                onChange={(e) => { setState(e.target.value); setDistrict(''); }}
              >
                <option value="">All states</option>
                {STATE_NAMES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>District</label>
              <select
                className={inputCls}
                value={district}
                disabled={!state}
                onChange={(e) => setDistrict(e.target.value)}
              >
                <option value="">{state ? 'All districts' : 'Select a state first'}</option>
                {districtsForState(state).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Price range (₹)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className={inputCls}
                />
                <span className="text-ink/40">–</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={deliveryOnly}
                onChange={(e) => setDeliveryOnly(e.target.checked)}
                className="h-4 w-4 rounded border-field-300 text-field-600 focus:ring-field-500"
              />
              Delivery available only
            </label>
          </div>
        </aside>

        {/* Results */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <button
              className="inline-flex items-center gap-1.5 rounded-lg border border-field-200 bg-white px-3 py-1.5 text-sm font-medium text-ink md:hidden"
              onClick={() => setShowFilters((s) => !s)}
            >
              {showFilters ? <X size={15} /> : <Filter size={15} />} Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>
            <span className="text-sm text-ink/60">{loading ? '…' : `${visible.length} results`}</span>
            <select className={`${inputCls} w-auto`} value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <LoadingSpinner label="Finding products…" />
          ) : visible.length === 0 ? (
            <div className="rounded-xl border border-dashed border-field-200 bg-white p-10 text-center">
              <p className="font-display text-lg font-semibold text-ink">No products match your filters</p>
              <p className="mt-1 text-sm text-ink/60">Try widening your search or clearing a filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {visible.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

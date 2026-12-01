import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, MapPin, Truck } from 'lucide-react';
import { resolvePhotoUrl } from '../api/client';

export default function ProductCard({ product }) {
  const photo = resolvePhotoUrl(product.photoUrl);
  const isNatural = product.categoryName === 'Natural Farming';

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-field-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-field-50">
        {photo ? (
          <img
            src={photo}
            alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-field-300">
            <Leaf size={40} />
          </div>
        )}
        {isNatural && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-field-700/95 px-2 py-1 text-[11px] font-semibold text-wheat-100">
            <Leaf size={12} /> Natural Farming
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <h3 className="font-display text-base font-semibold leading-snug text-ink line-clamp-2">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-1">
          <span className="font-display text-lg font-semibold text-soil-600">
            ₹{Number(product.pricePerUnit).toLocaleString('en-IN')}
          </span>
          <span className="text-xs text-ink/50">/ unit</span>
        </div>
        <div className="mt-1 flex items-center justify-between text-xs text-ink/60">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin size={13} className="shrink-0 text-field-500" />
            <span className="truncate">
              {product.villageCity}, {product.district}
            </span>
          </span>
          {product.deliveryAvailable && (
            <span className="inline-flex items-center gap-1 text-field-600" title="Delivery available">
              <Truck size={13} />
            </span>
          )}
        </div>
        <div className="text-xs text-ink/50">
          Qty available: <span className="font-medium text-ink/70">{Number(product.quantity)}</span>
        </div>
      </div>
    </Link>
  );
}

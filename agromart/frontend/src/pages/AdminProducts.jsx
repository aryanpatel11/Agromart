import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { adminAllProducts, adminSetProductActive } from '../api/products';
import { resolvePhotoUrl } from '../api/client';
import Banner from '../components/Banner';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    adminAllProducts().then(setProducts).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  async function toggleActive(p) {
    setBusyId(p.id);
    try {
      const updated = await adminSetProductActive(p.id, !p.active);
      setProducts((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-ink">Manage products</h1>
      <p className="mt-1 text-sm text-ink/60">All listings across every seller, including inactive ones.</p>

      {error && <div className="mt-5"><Banner tone="error">{error}</Banner></div>}

      {loading ? (
        <LoadingSpinner label="Loading products…" />
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-field-100 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-field-100 bg-field-50 text-left text-xs uppercase tracking-wide text-ink/50">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-field-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="flex items-center gap-3 px-4 py-3">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-field-50">
                      {p.photoUrl ? (
                        <img src={resolvePhotoUrl(p.photoUrl)} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-field-300">
                          <Leaf size={16} />
                        </div>
                      )}
                    </div>
                    <Link to={`/products/${p.id}`} className="font-medium text-ink hover:text-field-700">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink/60">{p.categoryName}</td>
                  <td className="px-4 py-3 text-ink/60">{p.district}, {p.state}</td>
                  <td className="px-4 py-3 text-ink/60">₹{Number(p.pricePerUnit).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${p.active ? 'bg-field-100 text-field-700' : 'bg-red-50 text-red-600'}`}>
                      {p.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => toggleActive(p)}
                      disabled={busyId === p.id}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-50 ${
                        p.active ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-field-100 text-field-700 hover:bg-field-200'
                      }`}
                    >
                      {p.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

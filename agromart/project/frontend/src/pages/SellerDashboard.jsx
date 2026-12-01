import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Leaf, MessageCircle, Pencil, Plus, ShieldAlert, Trash2, Truck } from 'lucide-react';
import { fetchMyProducts, deleteProduct } from '../api/products';
import { resolvePhotoUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Banner from '../components/Banner';
import LoadingSpinner from '../components/LoadingSpinner';

export default function SellerDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    fetchMyProducts()
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleDelete(id) {
    if (!window.confirm('Remove this listing? This cannot be undone.')) return;
    setBusyId(id);
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Seller dashboard</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-ink/60">
            {user?.name}'s listings
            {user?.gstVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-field-100 px-2 py-0.5 text-xs font-semibold text-field-700">
                <BadgeCheck size={12} /> GST Verified
              </span>
            ) : (
              <Link
                to="/profile"
                className="inline-flex items-center gap-1 rounded-full bg-wheat-50 px-2 py-0.5 text-xs font-semibold text-soil-700 hover:bg-wheat-100"
              >
                <ShieldAlert size={12} /> Verify your GST (optional)
              </Link>
            )}
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/chat"
            className="inline-flex items-center gap-2 rounded-lg border border-field-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-field-50"
          >
            <MessageCircle size={16} /> Messages
          </Link>
          <Link
            to="/seller/products/new"
            className="inline-flex items-center gap-2 rounded-lg bg-field-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-field-800"
          >
            <Plus size={16} /> Add product
          </Link>
        </div>
      </div>

      {error && <div className="mt-6"><Banner tone="error">{error}</Banner></div>}

      {loading ? (
        <LoadingSpinner label="Loading your listings…" />
      ) : products.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-field-200 bg-white p-12 text-center">
          <p className="font-display text-lg font-semibold text-ink">You haven't listed anything yet</p>
          <p className="mt-1 text-sm text-ink/60">Add your first product so farmers can find it.</p>
          <Link
            to="/seller/products/new"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-field-700 px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Plus size={16} /> Add product
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-xl border border-field-100 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-field-100 bg-field-50 text-left text-xs uppercase tracking-wide text-ink/50">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-field-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="flex items-center gap-3 px-4 py-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-field-50">
                      {p.photoUrl ? (
                        <img src={resolvePhotoUrl(p.photoUrl)} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-field-300">
                          <Leaf size={18} />
                        </div>
                      )}
                    </div>
                    <div>
                      <Link to={`/products/${p.id}`} className="font-medium text-ink hover:text-field-700">
                        {p.name}
                      </Link>
                      {p.deliveryAvailable && (
                        <span className="ml-2 inline-flex items-center gap-1 text-xs text-field-600">
                          <Truck size={12} /> delivery
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink/70">{p.categoryName}</td>
                  <td className="px-4 py-3 text-ink/70">₹{Number(p.pricePerUnit).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-ink/70">{Number(p.quantity)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        p.active ? 'bg-field-100 text-field-700' : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {p.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/seller/products/${p.id}/edit`}
                        className="rounded-lg p-2 text-field-700 hover:bg-field-50"
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </Link>
                      <button
                        onClick={() => handleDelete(p.id)}
                        disabled={busyId === p.id}
                        className="rounded-lg p-2 text-soil-600 hover:bg-soil-50 disabled:opacity-50"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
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

import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Leaf, Trash2, UploadCloud } from 'lucide-react';
import {
  createProduct, updateProduct, getProduct,
  uploadProductPhotos, deleteProductPhoto,
} from '../api/products';
import { fetchActiveCategories } from '../api/categories';
import { resolvePhotoUrl } from '../api/client';
import LocationPicker from '../components/LocationPicker';
import Banner from '../components/Banner';
import LoadingSpinner from '../components/LoadingSpinner';

const MAX_PHOTOS = 5;
const MAX_SIZE_BYTES = 2 * 1024 * 1024;

const EMPTY = {
  categoryId: '', name: '', description: '', quantity: '', pricePerUnit: '',
  deliveryAvailable: false, state: '', district: '', taluka: '', villageCity: '',
};

export default function ProductForm({ mode }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY);

  // Edit mode: photos already saved on the server, [{id, url}].
  const [savedPhotos, setSavedPhotos] = useState([]);
  // Create mode: photos picked but not uploaded yet - we upload them right
  // after the product itself is created, in the same submit action.
  const [pendingFiles, setPendingFiles] = useState([]); // File[]
  const [pendingPreviews, setPendingPreviews] = useState([]); // objectURL[]

  const [loading, setLoading] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchActiveCategories().then(setCategories);
  }, []);

  useEffect(() => {
    if (mode !== 'edit' || !id) return;
    getProduct(id)
      .then((p) => {
        setForm({
          categoryId: p.categoryId,
          name: p.name,
          description: p.description || '',
          quantity: p.quantity,
          pricePerUnit: p.pricePerUnit,
          deliveryAvailable: p.deliveryAvailable,
          state: p.state,
          district: p.district,
          taluka: p.taluka,
          villageCity: p.villageCity,
        });
        setSavedPhotos(p.photos || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [mode, id]);

  // Clean up local blob: preview URLs when they're no longer needed.
  useEffect(() => {
    return () => pendingPreviews.forEach((url) => URL.revokeObjectURL(url));
  }, [pendingPreviews]);

  function update(patch) {
    setForm((f) => ({ ...f, ...patch }));
  }

  function totalPhotoCount() {
    return mode === 'edit' ? savedPhotos.length + pendingFiles.length : pendingFiles.length;
  }

  function handlePickFiles(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = ''; // allow re-picking the same file later if removed
    if (!files.length) return;

    setError('');

    if (totalPhotoCount() + files.length > MAX_PHOTOS) {
      setError(`A product can have at most ${MAX_PHOTOS} photos (you already have ${totalPhotoCount()}).`);
      return;
    }
    const tooLarge = files.find((f) => f.size > MAX_SIZE_BYTES);
    if (tooLarge) {
      setError(`"${tooLarge.name}" is larger than 2MB. Please use a smaller image.`);
      return;
    }

    setPendingFiles((prev) => [...prev, ...files]);
    setPendingPreviews((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
  }

  function removePendingFile(index) {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
    setPendingPreviews((prev) => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  }

  async function handleSavedPhotoDelete(photoId) {
    try {
      const updated = await deleteProductPhoto(id, photoId);
      setSavedPhotos(updated.photos || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const payload = {
        categoryId: form.categoryId,
        name: form.name,
        description: form.description,
        quantity: Number(form.quantity),
        pricePerUnit: Number(form.pricePerUnit),
        deliveryAvailable: form.deliveryAvailable,
        state: form.state,
        district: form.district,
        taluka: form.taluka,
        villageCity: form.villageCity,
      };

      if (mode === 'create') {
        const created = await createProduct(payload);
        if (pendingFiles.length) {
          try {
            await uploadProductPhotos(created.id, pendingFiles);
          } catch (photoErr) {
            navigate(`/seller/products/${created.id}/edit`);
            setError(`Product created, but photos failed to upload: ${photoErr.message}. You can add them below.`);
            return;
          }
        }
        navigate('/seller');
      } else {
        await updateProduct(id, payload);
        if (pendingFiles.length) {
          const updated = await uploadProductPhotos(id, pendingFiles);
          setSavedPhotos(updated.photos || []);
          setPendingFiles([]);
          setPendingPreviews((prev) => {
            prev.forEach((u) => URL.revokeObjectURL(u));
            return [];
          });
        }
        setSuccess('Product updated.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingSpinner full />;

  const inputCls =
    'w-full rounded-lg border border-field-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-field-500 focus:ring-1 focus:ring-field-500';
  const labelCls = 'block text-sm font-medium text-ink mb-1';
  const thumbCls = 'group relative aspect-square overflow-hidden rounded-lg border border-field-100';

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-ink">
        {mode === 'create' ? 'Add a product' : 'Edit product'}
      </h1>
      <p className="mt-1 text-sm text-ink/60">
        Fill in the details and add your photos below, then save once — everything is created together.
      </p>

      {error && <div className="mt-5"><Banner tone="error">{error}</Banner></div>}
      {success && <div className="mt-5"><Banner tone="success">{success}</Banner></div>}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5 rounded-xl border border-field-100 bg-white p-6">
        <div>
          <label className={labelCls}>Category *</label>
          <select className={inputCls} required value={form.categoryId} onChange={(e) => update({ categoryId: e.target.value })}>
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <p className="mt-1 text-xs text-ink/50">
            Making a Jeevamrutha, Agniastra or similar? Choose the <strong>Natural Farming</strong> category
            so it shows up on our dedicated Natural Farming page.
          </p>
        </div>

        <div>
          <label className={labelCls}>Product name *</label>
          <input className={inputCls} required maxLength={200} value={form.name} onChange={(e) => update({ name: e.target.value })} />
        </div>

        <div>
          <label className={labelCls}>Description</label>
          <textarea className={inputCls} rows={4} value={form.description} onChange={(e) => update({ description: e.target.value })} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Quantity available *</label>
            <input type="number" min="0" step="0.01" className={inputCls} required value={form.quantity} onChange={(e) => update({ quantity: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Price per unit (₹) *</label>
            <input type="number" min="0.01" step="0.01" className={inputCls} required value={form.pricePerUnit} onChange={(e) => update({ pricePerUnit: e.target.value })} />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-field-300 text-field-600 focus:ring-field-500"
            checked={form.deliveryAvailable}
            onChange={(e) => update({ deliveryAvailable: e.target.checked })}
          />
          Delivery available for this product
        </label>

        <div>
          <p className={labelCls}>Product location *</p>
          <LocationPicker value={form} onChange={(loc) => update(loc)} required />
        </div>

        {/* Photos are part of the same form now, for both create and edit */}
        <div className="border-t border-field-100 pt-5">
          <p className={labelCls}>Photos</p>

          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {mode === 'edit' && savedPhotos.map((ph) => (
              <div key={ph.id} className={thumbCls}>
                <img src={resolvePhotoUrl(ph.url)} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleSavedPhotoDelete(ph.id)}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1.5 text-white opacity-0 transition group-hover:opacity-100"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}

            {pendingPreviews.map((url, i) => (
              <div key={url} className={thumbCls}>
                <img src={url} alt="" className="h-full w-full object-cover" />
                <span className="absolute left-1 top-1 rounded bg-wheat-400 px-1.5 py-0.5 text-[10px] font-semibold text-field-900">
                  New
                </span>
                <button
                  type="button"
                  onClick={() => removePendingFile(i)}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1.5 text-white opacity-0 transition group-hover:opacity-100"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}

            {totalPhotoCount() === 0 && (
              <div className="col-span-full flex aspect-[4/1] items-center justify-center rounded-lg border border-dashed border-field-200 text-field-300">
                <Leaf size={28} />
              </div>
            )}
          </div>

          <label className="mt-4 flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-field-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-field-50">
            <UploadCloud size={16} />
            Add photos ({totalPhotoCount()}/{MAX_PHOTOS}, 2MB each)
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              disabled={totalPhotoCount() >= MAX_PHOTOS}
              onChange={handlePickFiles}
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-field-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-field-800 disabled:opacity-60"
        >
          {saving ? 'Saving…' : mode === 'create' ? 'Create product' : 'Save changes'}
        </button>
      </form>

      <button
        onClick={() => navigate('/seller')}
        className="mt-6 text-sm font-medium text-ink/50 hover:text-ink"
      >
        ← Back to seller dashboard
      </button>
    </div>
  );
}

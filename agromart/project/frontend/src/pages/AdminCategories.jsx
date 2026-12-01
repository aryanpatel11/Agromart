import React, { useEffect, useState } from 'react';
import { Leaf, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  adminFetchAllCategories, adminCreateCategory, adminUpdateCategory,
  adminSetCategoryActive, adminDeleteCategory,
} from '../api/categories';
import Banner from '../components/Banner';
import LoadingSpinner from '../components/LoadingSpinner';

const EMPTY = { name: '', description: '' };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    adminFetchAllCategories().then(setCategories).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  function startEdit(c) {
    setEditingId(c.id);
    setForm({ name: c.name, description: c.description || '' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        const updated = await adminUpdateCategory(editingId, form);
        setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      } else {
        const created = await adminCreateCategory(form);
        setCategories((prev) => [...prev, created]);
      }
      cancelEdit();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(c) {
    try {
      const updated = await adminSetCategoryActive(c.id, !c.active);
      setCategories((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(c) {
    if (!window.confirm(`Delete category "${c.name}"? This only works if no products use it.`)) return;
    try {
      await adminDeleteCategory(c.id);
      setCategories((prev) => prev.filter((x) => x.id !== c.id));
    } catch (err) {
      setError(err.message);
    }
  }

  const inputCls =
    'w-full rounded-lg border border-field-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-field-500 focus:ring-1 focus:ring-field-500';

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-ink">Manage categories</h1>

      {error && <div className="mt-5"><Banner tone="error">{error}</Banner></div>}

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 rounded-xl border border-field-100 bg-white p-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-field-700">Name</label>
          <input
            className={inputCls}
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Natural Farming"
          />
        </div>
        <div className="flex-1">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-field-700">Description</label>
          <input
            className={inputCls}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-field-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-field-800 disabled:opacity-60"
          >
            <Plus size={15} /> {editingId ? 'Save' : 'Add'}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="rounded-lg border border-field-200 px-4 py-2.5 text-sm font-medium text-ink">
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading categories…" />
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-field-100 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-field-100 bg-field-50 text-left text-xs uppercase tracking-wide text-ink/50">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-field-100">
              {categories.map((c) => (
                <tr key={c.id}>
                  <td className="flex items-center gap-2 px-4 py-3 font-medium text-ink">
                    {c.name === 'Natural Farming' && <Leaf size={14} className="text-field-600" />}
                    {c.name}
                  </td>
                  <td className="px-4 py-3 text-ink/60">{c.description || '—'}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive(c)}
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        c.active ? 'bg-field-100 text-field-700' : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {c.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => startEdit(c)} className="rounded-lg p-2 text-field-700 hover:bg-field-50">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleDelete(c)} className="rounded-lg p-2 text-soil-600 hover:bg-soil-50">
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

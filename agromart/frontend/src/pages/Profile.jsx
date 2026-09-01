import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateMe } from '../api/users';
import LocationPicker from '../components/LocationPicker';
import Banner from '../components/Banner';
import LoadingSpinner from '../components/LoadingSpinner';

const EMPTY = { name: '', phone: '', secondPhone: '', address: '', state: '', district: '', taluka: '', villageCity: '' };

export default function Profile() {
  const { user, refreshUser, loading } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        secondPhone: user.secondPhone || '',
        address: user.address || '',
        state: user.state || '',
        district: user.district || '',
        taluka: user.taluka || '',
        villageCity: user.villageCity || '',
      });
    }
  }, [user]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await updateMe(form);
      await refreshUser();
      setMessage('Profile updated.');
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

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-ink">My profile</h1>
      <p className="mt-1 text-sm text-ink/60">
        Roles: <span className="font-medium text-field-700">{user?.roles?.join(', ')}</span>
        {user?.email && <span className="ml-3">Email: {user.email}</span>}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-xl border border-field-100 bg-white p-6">
        {message && <Banner tone="success">{message}</Banner>}
        {error && <Banner tone="error">{error}</Banner>}

        <div>
          <label className={labelCls}>Full name</label>
          <input
            className={inputCls}
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Phone</label>
            <input
              className={inputCls}
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelCls}>Alternate phone</label>
            <input
              className={inputCls}
              value={form.secondPhone}
              onChange={(e) => setForm((f) => ({ ...f, secondPhone: e.target.value }))}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Address</label>
          <input
            className={inputCls}
            value={form.address}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
          />
        </div>

        <LocationPicker value={form} onChange={(loc) => setForm((f) => ({ ...f, ...loc }))} />

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-field-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-field-800 disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}

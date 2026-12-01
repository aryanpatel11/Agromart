import React, { useEffect, useState } from 'react';
import { BadgeCheck, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateMe, verifyGst } from '../api/users';
import LocationPicker from '../components/LocationPicker';
import Banner from '../components/Banner';
import LoadingSpinner from '../components/LoadingSpinner';

const EMPTY = { name: '', phone: '', secondPhone: '', address: '', state: '', district: '', taluka: '', villageCity: '' };

export default function Profile() {
  const { user, refreshUser, loading, isSeller } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [gstNumber, setGstNumber] = useState('');
  const [gstSaving, setGstSaving] = useState(false);
  const [gstMessage, setGstMessage] = useState('');
  const [gstError, setGstError] = useState('');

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

  async function handleGstSubmit(e) {
    e.preventDefault();
    setGstSaving(true);
    setGstMessage('');
    setGstError('');
    try {
      await verifyGst(gstNumber.trim().toUpperCase());
      await refreshUser();
      setGstMessage('GST number verified successfully.');
      setGstNumber('');
    } catch (err) {
      setGstError(err.message);
    } finally {
      setGstSaving(false);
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

      {isSeller && (
        <div className="mt-8 rounded-xl border border-field-100 bg-white p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <ShieldCheck size={19} className="text-field-700" /> GST Verification
          </h2>

          {user?.gstVerified ? (
            <div className="mt-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-field-100 px-3 py-1 text-sm font-semibold text-field-700">
                <BadgeCheck size={15} /> Verified
              </span>
              <p className="mt-2 text-sm text-ink/60">
                GSTIN <span className="font-medium text-ink">{user.gstNumber}</span>
                {user.gstTradeName && <> — registered as <span className="font-medium text-ink">{user.gstTradeName}</span></>}.
                Buyers see a "Verified Seller" badge on your listings.
              </p>
            </div>
          ) : (
            <>
              <p className="mt-2 text-sm text-ink/60">
                Verify your GSTIN to show a "Verified Seller" badge on your listings. We check it
                directly against the government GST registry — your trade name is pulled from
                there, not typed by hand.
              </p>
              <form onSubmit={handleGstSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
                {gstMessage && <div className="sm:w-full"><Banner tone="success">{gstMessage}</Banner></div>}
                {gstError && <div className="sm:w-full"><Banner tone="error">{gstError}</Banner></div>}
                <input
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value)}
                  required
                  maxLength={15}
                  placeholder="e.g. 27AAPFU0939F1ZV"
                  className="flex-1 rounded-lg border border-field-200 px-3 py-2.5 text-sm uppercase tracking-wide outline-none focus:border-field-500 focus:ring-1 focus:ring-field-500"
                />
                <button
                  type="submit"
                  disabled={gstSaving}
                  className="rounded-lg bg-field-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-field-800 disabled:opacity-60"
                >
                  {gstSaving ? 'Verifying…' : 'Verify GSTIN'}
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}

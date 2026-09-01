import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateMe } from '../api/users';
import { loginWithGoogle, loginWithPhone } from '../api/auth';
import { startPhoneSignIn, resetRecaptcha } from '../firebase';
import LocationPicker from '../components/LocationPicker';
import Banner from '../components/Banner';
import LoadingSpinner from '../components/LoadingSpinner';

function decodeJwtPayload(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(base64))));
  } catch {
    return {};
  }
}

export default function BecomeSeller() {
  const { user, isSeller, applyAuthResponse, loading } = useAuth();
  const navigate = useNavigate();
  const googleButtonRef = useRef(null);

  const [form, setForm] = useState({
    name: '', phone: '', address: '', state: '', district: '', taluka: '', villageCity: '',
  });
  const [step, setStep] = useState('details'); // details | verify-choose | verify-otp
  const [otpPhone, setOtpPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isSeller) navigate('/seller', { replace: true });
  }, [isSeller, navigate]);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        state: user.state || '',
        district: user.district || '',
        taluka: user.taluka || '',
        villageCity: user.villageCity || '',
      });
      setOtpPhone(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (step !== 'verify-choose') return;
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google?.accounts?.id) return;
    window.google.accounts.id.initialize({ client_id: clientId, callback: handleGoogleCredential });
    if (googleButtonRef.current) {
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: 'filled_black', size: 'large', shape: 'pill', width: 320, text: 'continue_with',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const requiredFilled = form.name && form.phone && form.address && form.state && form.district && form.taluka && form.villageCity;

  async function handleDetailsSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await updateMe(form);
      setOtpPhone(form.phone);
      setStep('verify-choose');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function finishAsSeller(authResponse) {
    await applyAuthResponse(authResponse);
    navigate('/seller', { replace: true });
  }

  async function handleGoogleCredential(response) {
    setError('');
    setBusy(true);
    try {
      const payload = decodeJwtPayload(response.credential);
      const authResponse = await loginWithGoogle({
        token: response.credential,
        requestedRole: 'SELLER',
        name: form.name || payload.name || '',
        phone: form.phone,
        address: form.address,
        villageCity: form.villageCity,
        taluka: form.taluka,
        district: form.district,
        state: form.state,
      });
      await finishAsSeller(authResponse);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function normalizePhone(value) {
    const digits = value.replace(/\D/g, '');
    if (value.trim().startsWith('+')) return `+${digits}`;
    return digits.length === 10 ? `+91${digits}` : `+${digits}`;
  }

  async function handleSendOtp() {
    setError('');
    setBusy(true);
    try {
      const result = await startPhoneSignIn(normalizePhone(otpPhone));
      setConfirmationResult(result);
      setStep('verify-otp');
    } catch (err) {
      resetRecaptcha();
      setError(err.message || 'Could not send OTP.');
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const credential = await confirmationResult.confirm(otp);
      resetRecaptcha();
      const idToken = await credential.user.getIdToken();
      const authResponse = await loginWithPhone({
        token: idToken,
        requestedRole: 'SELLER',
        name: form.name,
        address: form.address,
        villageCity: form.villageCity,
        taluka: form.taluka,
        district: form.district,
        state: form.state,
      });
      await finishAsSeller(authResponse);
    } catch (err) {
      setError(err.message || 'Invalid or expired code.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingSpinner full />;

  const inputCls =
    'w-full rounded-lg border border-field-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-field-500 focus:ring-1 focus:ring-field-500';
  const labelCls = 'block text-sm font-medium text-ink mb-1';

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-field-700 text-wheat-200">
          <Store size={22} />
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold text-ink">Become a seller</h1>
        <p className="mt-1 text-sm text-ink/60">
          List seeds, tools, equipment or natural farming inputs and reach farmers directly.
        </p>
      </div>

      {error && <div className="mb-4"><Banner tone="error">{error}</Banner></div>}

      {step === 'details' && (
        <form onSubmit={handleDetailsSubmit} className="space-y-5 rounded-xl border border-field-100 bg-white p-6">
          <div>
            <label className={labelCls}>Full name *</label>
            <input className={inputCls} required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label className={labelCls}>Phone number *</label>
            <input className={inputCls} required placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </div>
          <div>
            <label className={labelCls}>Shop / farm address *</label>
            <input className={inputCls} required value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          </div>
          <LocationPicker value={form} onChange={(loc) => setForm((f) => ({ ...f, ...loc }))} required />

          <button
            type="submit"
            disabled={busy || !requiredFilled}
            className="w-full rounded-lg bg-field-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-field-800 disabled:opacity-50"
          >
            {busy ? 'Saving…' : 'Continue'}
          </button>
        </form>
      )}

      {step === 'verify-choose' && (
        <div className="space-y-4 rounded-xl border border-field-100 bg-white p-6 text-center">
          <p className="text-sm text-ink/70">
            Almost there — verify your identity once more to activate your seller account.
          </p>
          <div className="flex justify-center" ref={googleButtonRef} />
          <div className="flex items-center gap-3 text-xs text-ink/40">
            <span className="h-px flex-1 bg-field-200" /> or <span className="h-px flex-1 bg-field-200" />
          </div>
          <button
            onClick={handleSendOtp}
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-field-300 bg-white py-3 text-sm font-semibold text-ink shadow-sm transition hover:bg-field-50 disabled:opacity-60"
          >
            <Phone size={17} /> Verify with OTP on {otpPhone}
          </button>
          <div id="recaptcha-container" />
          <button onClick={() => setStep('details')} className="text-xs font-medium text-ink/50 hover:text-ink">
            ← Edit details
          </button>
        </div>
      )}

      {step === 'verify-otp' && (
        <form onSubmit={handleVerifyOtp} className="space-y-4 rounded-xl border border-field-100 bg-white p-6">
          <label className={labelCls}>6-digit code sent to {otpPhone}</label>
          <input
            className={`${inputCls} text-center text-lg tracking-[0.5em]`}
            maxLength={6}
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-field-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-field-800 disabled:opacity-60"
          >
            {busy ? 'Verifying…' : 'Verify & activate seller account'}
          </button>
        </form>
      )}
    </div>
  );
}

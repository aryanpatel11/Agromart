import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Phone, ShieldCheck, Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { loginWithGoogle, loginWithPhone } from '../api/auth';
import { startPhoneSignIn, resetRecaptcha } from '../firebase';
import Banner from '../components/Banner';

function decodeJwtPayload(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(base64))));
  } catch {
    return {};
  }
}

export default function Login() {
  const { applyAuthResponse, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const googleButtonRef = useRef(null);

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [mode, setMode] = useState('choose'); // choose | phone-entry | phone-otp
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);

  const redirectTo = location.state?.from?.pathname;

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo || '/dashboard', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google?.accounts?.id) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: handleGoogleCredential,
    });

    if (googleButtonRef.current) {
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: 'filled_black',
        size: 'large',
        shape: 'pill',
        width: 320,
        text: 'continue_with',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function afterLogin(authResponse) {
    const me = await applyAuthResponse(authResponse);
    if (me?.roles?.includes('ADMIN')) {
      navigate('/admin', { replace: true });
    } else {
      navigate(redirectTo || '/dashboard', { replace: true });
    }
  }

  async function handleGoogleCredential(response) {
    setError('');
    setBusy(true);
    try {
      const payload = decodeJwtPayload(response.credential);
      const authResponse = await loginWithGoogle({
        token: response.credential,
        requestedRole: 'BUYER',
        name: payload.name || '',
      });
      await afterLogin(authResponse);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function normalizePhone(value) {
    const digits = value.replace(/\D/g, '');
    if (value.trim().startsWith('+')) return `+${digits}`;
    // Default to India country code if the person only typed 10 digits.
    return digits.length === 10 ? `+91${digits}` : `+${digits}`;
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const e164 = normalizePhone(phone);
      const result = await startPhoneSignIn(e164);
      setConfirmationResult(result);
      setMode('phone-otp');
    } catch (err) {
      resetRecaptcha();
      setError(err.message || 'Could not send OTP. Please check the number and try again.');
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
      const idToken = await credential.user.getIdToken();
      const authResponse = await loginWithPhone({
        token: idToken,
        requestedRole: 'BUYER',
        name,
      });
      await afterLogin(authResponse);
    } catch (err) {
      setError(err.message || 'Invalid or expired code. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const inputCls =
    'w-full rounded-lg border border-field-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-field-500 focus:ring-1 focus:ring-field-500';

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-field-700 text-wheat-200">
          <Sprout size={22} />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold text-ink">Welcome to AgroMart</h1>
        <p className="mt-1 text-sm text-ink/60">
          {mode === 'choose' && 'Log in to browse, list products, and chat.'}
          {mode === 'phone-entry' && 'Enter your mobile number to get a one-time code.'}
          {mode === 'phone-otp' && `Enter the code sent to ${phone}.`}
        </p>
      </div>

      <div className="mt-8 space-y-4">
        {error && <Banner tone="error">{error}</Banner>}

        {mode === 'choose' && (
          <>
            <div className="flex justify-center" ref={googleButtonRef} />
            {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
              <Banner tone="info">Set VITE_GOOGLE_CLIENT_ID in your .env to enable Google sign-in.</Banner>
            )}

            <div className="flex items-center gap-3 text-xs text-ink/40">
              <span className="h-px flex-1 bg-field-200" />
              or
              <span className="h-px flex-1 bg-field-200" />
            </div>

            <button
              onClick={() => setMode('phone-entry')}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-field-300 bg-white py-3 text-sm font-semibold text-ink shadow-sm transition hover:bg-field-50"
            >
              <Phone size={17} /> Continue with phone number
            </button>

            <p className="pt-2 text-center text-xs leading-relaxed text-ink/40">
              By continuing you agree this account is used to buy or sell agricultural goods on
              AgroMart. Admin accounts are pre-configured and detected automatically on sign-in.
            </p>
          </>
        )}

        {mode === 'phone-entry' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Mobile number</label>
              <input
                className={inputCls}
                placeholder="+91 98765 43210"
                value={phone}
                required
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">
                Your name <span className="text-ink/40">(only needed the first time)</span>
              </label>
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div id="recaptcha-container" />
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-field-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-field-800 disabled:opacity-60"
            >
              {busy ? 'Sending code…' : 'Send OTP'}
            </button>
            <button
              type="button"
              onClick={() => setMode('choose')}
              className="w-full text-center text-xs font-medium text-ink/50 hover:text-ink"
            >
              ← Back
            </button>
          </form>
        )}

        {mode === 'phone-otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">6-digit code</label>
              <input
                className={`${inputCls} text-center text-lg tracking-[0.5em]`}
                maxLength={6}
                value={otp}
                required
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-field-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-field-800 disabled:opacity-60"
            >
              {busy ? 'Verifying…' : 'Verify & continue'}
            </button>
            <button
              type="button"
              onClick={() => setMode('phone-entry')}
              className="w-full text-center text-xs font-medium text-ink/50 hover:text-ink"
            >
              ← Use a different number
            </button>
          </form>
        )}

        <div className="mt-6 flex items-start gap-2 rounded-lg bg-wheat-50 p-3 text-xs text-soil-700">
          <ShieldCheck size={15} className="mt-0.5 shrink-0" />
          <span>
            Testing locally? Use one of the Firebase test phone numbers you configured in the
            Firebase console (Authentication → Sign-in method → Phone → Phone numbers for testing)
            with its fixed OTP — no real SMS will be sent for those numbers.
          </span>
        </div>
      </div>
    </div>
  );
}

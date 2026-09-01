// Firebase is used only for phone-number (OTP) authentication.
// Google sign-in uses Google Identity Services directly (see LoginPage) so that
// the ID token can be verified by user-service against agromart.google.client-id.
import { initializeApp } from 'firebase/app';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);

let recaptchaVerifier = null;

/** Lazily creates (once) the invisible reCAPTCHA needed by Firebase phone auth. */
export function getRecaptchaVerifier(containerId = 'recaptcha-container') {
  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(firebaseAuth, containerId, {
      size: 'normal',
    });
  }
  return recaptchaVerifier;
}

export function resetRecaptcha() {
  if (recaptchaVerifier) {
    recaptchaVerifier.clear();
    recaptchaVerifier = null;
  }
}

/**
 * Starts the phone OTP flow. Returns a Firebase ConfirmationResult whose
 * .confirm(code) resolves to a UserCredential containing the ID token we
 * send to POST /api/auth/phone.
 */
export async function startPhoneSignIn(phoneNumberE164) {
  const verifier = getRecaptchaVerifier();
  return signInWithPhoneNumber(firebaseAuth, phoneNumberE164, verifier);
}

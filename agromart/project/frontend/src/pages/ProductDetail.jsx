import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BadgeCheck, Leaf, Mail, MapPin, MessageCircle, Phone, Truck } from 'lucide-react';
import { getProduct } from '../api/products';
import { fetchPublicProfile } from '../api/users';
import { createOrGetConversation } from '../api/chat';
import { initiateCall } from '../api/calls';
import { resolvePhotoUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Banner from '../components/Banner';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [product, setProduct] = useState(null);
  const [seller, setSeller] = useState(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const [showPhoneForm, setShowPhoneForm] = useState(false);
  const [buyerPhone, setBuyerPhone] = useState('');
  const [callLoading, setCallLoading] = useState(false);
  const [callMessage, setCallMessage] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getProduct(id)
      .then((p) => {
        setProduct(p);
        return fetchPublicProfile(p.sellerId).catch(() => null);
      })
      .then(setSeller)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user?.phone && !buyerPhone) setBuyerPhone(user.phone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function handleChat() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    try {
      setChatLoading(true);
      const conversation = await createOrGetConversation(product.sellerId);
      navigate(`/chat/${conversation.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setChatLoading(false);
    }
  }

  function handleCallClick() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    setCallMessage('');
    setShowPhoneForm(true);
  }

  async function handleCallConfirm(e) {
    e.preventDefault();
    setError('');
    setCallLoading(true);
    try {
      const { twilioNumber, expiresInSeconds } = await initiateCall({
        sellerId: product.sellerId,
        buyerPhone,
      });
      setCallMessage(
        `Connecting you now — your phone app will open. Dial through and you'll be bridged to the ` +
        `seller within ${Math.round(expiresInSeconds / 60)} minutes. The seller never sees your number, ` +
        `and you never see theirs.`
      );
      // Opens the native phone dialer pre-filled with the shared AgroMart
      // number; the buyer still has to press call themselves (browsers never
      // auto-dial), which is exactly what keeps this a one-tap, no-password flow.
      window.location.href = `tel:${twilioNumber}`;
    } catch (err) {
      setError(err.message);
    } finally {
      setCallLoading(false);
    }
  }

  if (loading) return <LoadingSpinner full label="Loading product…" />;
  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Banner tone="error">{error || 'Product not found.'}</Banner>
        <Link to="/browse" className="mt-6 inline-block text-sm font-medium text-field-700 hover:underline">
          ← Back to browse
        </Link>
      </div>
    );
  }

  const photos = product.photos?.length ? product.photos : product.photoUrl ? [{ id: 'primary', url: product.photoUrl }] : [];
  const isNatural = product.categoryName === 'Natural Farming';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="mb-6 text-sm text-ink/50">
        <Link to="/browse" className="hover:text-field-700">Browse</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink/70">{product.categoryName}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="aspect-square w-full overflow-hidden rounded-xl border border-field-100 bg-field-50">
            {photos.length ? (
              <img
                src={resolvePhotoUrl(photos[activePhoto]?.url)}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-field-300">
                <Leaf size={64} />
              </div>
            )}
          </div>
          {photos.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {photos.map((ph, i) => (
                <button
                  key={ph.id}
                  onClick={() => setActivePhoto(i)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                    i === activePhoto ? 'border-field-600' : 'border-transparent'
                  }`}
                >
                  <img src={resolvePhotoUrl(ph.url)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {isNatural && (
            <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-field-100 px-2.5 py-1 text-xs font-semibold text-field-700">
              <Leaf size={13} /> Natural Farming
            </span>
          )}
          <h1 className="font-display text-3xl font-semibold text-ink">{product.name}</h1>
          <p className="mt-1 text-sm text-ink/50">{product.categoryName}</p>

          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-3xl font-semibold text-soil-600">
              ₹{Number(product.pricePerUnit).toLocaleString('en-IN')}
            </span>
            <span className="text-sm text-ink/50">per unit</span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-field-100 bg-white p-3">
              <span className="block text-xs uppercase tracking-wide text-ink/40">Available quantity</span>
              <span className="font-medium text-ink">{Number(product.quantity)}</span>
            </div>
            <div className="rounded-lg border border-field-100 bg-white p-3">
              <span className="block text-xs uppercase tracking-wide text-ink/40">Delivery</span>
              <span className="inline-flex items-center gap-1 font-medium text-ink">
                <Truck size={14} className={product.deliveryAvailable ? 'text-field-600' : 'text-ink/30'} />
                {product.deliveryAvailable ? 'Available' : 'Pickup only'}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg border border-field-100 bg-white p-3 text-sm">
            <MapPin size={16} className="mt-0.5 shrink-0 text-field-600" />
            <span>
              {product.villageCity}, {product.taluka}, {product.district}, {product.state}
            </span>
          </div>

          {product.description && (
            <div className="mt-6">
              <h2 className="font-display text-base font-semibold text-ink">Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/70">{product.description}</p>
            </div>
          )}

          {/* Seller card */}
          <div className="mt-8 rounded-xl border border-field-100 bg-field-50 p-5">
            <h2 className="font-display text-base font-semibold text-ink">Seller</h2>
            {seller ? (
              <div className="mt-3 space-y-2 text-sm">
                <p className="flex items-center gap-1.5 font-medium text-ink">
                  {seller.name}
                  {seller.gstVerified && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full bg-field-100 px-2 py-0.5 text-xs font-semibold text-field-700"
                      title={seller.gstTradeName ? `GST-verified as ${seller.gstTradeName}` : 'GST-verified seller'}
                    >
                      <BadgeCheck size={13} /> Verified Seller
                    </span>
                  )}
                </p>
                {seller.email && (
                  <a href={`mailto:${seller.email}`} className="flex items-center gap-2 text-ink/70 hover:text-field-700">
                    <Mail size={15} /> {seller.email}
                  </a>
                )}
                <p className="flex items-start gap-2 text-ink/60">
                  <MapPin size={15} className="mt-0.5 shrink-0" />
                  {seller.address ? `${seller.address}, ` : ''}
                  {seller.villageCity}, {seller.district}, {seller.state}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-ink/50">Seller contact details are unavailable right now.</p>
            )}
            <p className="mt-3 text-sm text-ink/60">Contact the seller through chat or call below.</p>

            {callMessage && <div className="mt-4"><Banner tone="success">{callMessage}</Banner></div>}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                onClick={handleCallClick}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-field-300 bg-white px-4 py-2.5 text-sm font-semibold text-field-800 shadow-sm transition hover:bg-field-50"
              >
                <Phone size={16} /> Call seller
              </button>
              <button
                onClick={handleChat}
                disabled={chatLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-field-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-field-800 disabled:opacity-60"
              >
                <MessageCircle size={17} />
                {chatLoading ? 'Opening…' : 'Chat with seller'}
              </button>
            </div>

            {showPhoneForm && (
              <form onSubmit={handleCallConfirm} className="mt-4 space-y-2 rounded-lg border border-field-200 bg-white p-3">
                <label className="block text-xs font-medium text-ink/70">
                  Your number (we never share it with the seller)
                </label>
                <input
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  required
                  placeholder="+91 98765 43210"
                  className="w-full rounded-lg border border-field-200 px-3 py-2 text-sm outline-none focus:border-field-500 focus:ring-1 focus:ring-field-500"
                />
                <button
                  type="submit"
                  disabled={callLoading}
                  className="w-full rounded-lg bg-field-700 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {callLoading ? 'Connecting…' : 'Confirm & call'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

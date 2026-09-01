import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Leaf, Mail, MapPin, MessageCircle, Phone, Truck } from 'lucide-react';
import { getProduct } from '../api/products';
import { fetchPublicProfile } from '../api/users';
import { createOrGetConversation } from '../api/chat';
import { resolvePhotoUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Banner from '../components/Banner';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [seller, setSeller] = useState(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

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
                <p className="font-medium text-ink">{seller.name}</p>
                {seller.phone && (
                  <a href={`tel:${seller.phone}`} className="flex items-center gap-2 text-ink/70 hover:text-field-700">
                    <Phone size={15} /> {seller.phone}
                  </a>
                )}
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

            <button
              onClick={handleChat}
              disabled={chatLoading}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-field-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-field-800 disabled:opacity-60"
            >
              <MessageCircle size={17} />
              {chatLoading ? 'Opening chat…' : 'Chat with seller'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

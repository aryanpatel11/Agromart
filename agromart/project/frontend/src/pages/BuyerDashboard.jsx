import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Search, Store, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function BuyerDashboard() {
  const { user, isSeller } = useAuth();

  const cards = [
    {
      to: '/browse',
      icon: Search,
      title: 'Browse products',
      desc: 'Search seeds, tools, equipment and natural farming inputs near you.',
    },
    {
      to: '/chat',
      icon: MessageCircle,
      title: 'My messages',
      desc: 'Continue conversations with sellers you have contacted.',
    },
    {
      to: isSeller ? '/seller' : '/become-seller',
      icon: Store,
      title: isSeller ? 'Seller dashboard' : 'Become a seller',
      desc: isSeller ? 'Manage your product listings.' : 'List your own products and reach farmers directly.',
    },
    {
      to: '/profile',
      icon: User,
      title: 'My profile',
      desc: 'Update your name, phone and location details.',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-ink">
        Welcome back{user?.name ? `, ${user.name}` : ''}
      </h1>
      <p className="mt-1 text-sm text-ink/60">Here's everything you can do on AgroMart.</p>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {cards.map(({ to, icon: Icon, title, desc }) => (
          <Link
            key={title}
            to={to}
            className="flex items-start gap-4 rounded-xl border border-field-100 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-field-100 text-field-700">
              <Icon size={20} />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold text-ink">{title}</h3>
              <p className="mt-1 text-sm text-ink/60">{desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

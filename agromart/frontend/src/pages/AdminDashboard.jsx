import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, ShieldCheck, Store, Users } from 'lucide-react';
import { adminListUsers } from '../api/users';
import { adminAllProducts } from '../api/products';
import { adminFetchAllCategories } from '../api/categories';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all([adminListUsers(), adminAllProducts(), adminFetchAllCategories()]).then(
      ([users, products, categories]) => {
        setStats({
          totalUsers: users.length,
          buyers: users.filter((u) => u.roles.includes('BUYER')).length,
          sellers: users.filter((u) => u.roles.includes('SELLER')).length,
          totalProducts: products.length,
          activeProducts: products.filter((p) => p.active).length,
          categories: categories.length,
        });
      }
    );
  }, []);

  if (!stats) return <LoadingSpinner full />;

  const cards = [
    { label: 'Total users', value: stats.totalUsers, sub: `${stats.buyers} buyers · ${stats.sellers} sellers`, icon: Users },
    { label: 'Products', value: stats.totalProducts, sub: `${stats.activeProducts} active`, icon: Store },
    { label: 'Categories', value: stats.categories, sub: 'Including Natural Farming', icon: LayoutGrid },
  ];

  const links = [
    { to: '/admin/users', title: 'Manage users', desc: 'View accounts, roles and enable or disable access.', icon: Users },
    { to: '/admin/products', title: 'Manage products', desc: 'Review every listing and deactivate ones that break the rules.', icon: Store },
    { to: '/admin/categories', title: 'Manage categories', desc: 'Add, rename or retire product categories.', icon: LayoutGrid },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="text-field-700" size={22} />
        <h1 className="font-display text-3xl font-semibold text-ink">Admin dashboard</h1>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map(({ label, value, sub, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-field-100 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink/50">{label}</span>
              <Icon className="text-field-400" size={18} />
            </div>
            <p className="mt-2 font-display text-3xl font-semibold text-ink">{value}</p>
            <p className="mt-1 text-xs text-ink/50">{sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {links.map(({ to, title, desc, icon: Icon }) => (
          <Link
            key={to}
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

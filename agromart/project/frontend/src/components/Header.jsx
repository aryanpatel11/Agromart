import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Leaf, Menu, MessageCircle, ShieldCheck, Sprout, Store, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navLinkCls = ({ isActive }) =>
  `text-sm font-medium transition hover:text-field-700 ${isActive ? 'text-field-700' : 'text-ink/70'}`;

export default function Header() {
  const { isAuthenticated, isAdmin, isSeller, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    setOpen(false);
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-field-100 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-field-700 text-wheat-200">
            <Sprout size={20} />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-field-800">AgroMart</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/browse" className={navLinkCls}>Browse</NavLink>
          <NavLink to="/natural-farming" className={navLinkCls}>
            <span className="inline-flex items-center gap-1"><Leaf size={14} /> Natural Farming</span>
          </NavLink>
          <NavLink to="/about" className={navLinkCls}>About</NavLink>
          <NavLink to="/contact" className={navLinkCls}>Contact</NavLink>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/chat"
                className="rounded-lg p-2 text-field-700 hover:bg-field-50"
                title="Messages"
              >
                <MessageCircle size={20} />
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-field-700 hover:bg-field-50"
                >
                  <ShieldCheck size={16} /> Admin
                </Link>
              )}
              {isSeller && (
                <Link
                  to="/seller"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-field-700 hover:bg-field-50"
                >
                  <Store size={16} /> Seller
                </Link>
              )}
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="inline-flex items-center gap-2 rounded-lg border border-field-200 bg-white px-3 py-2 text-sm font-medium text-ink hover:bg-field-50"
              >
                <User size={16} />
                {user?.name || 'Account'}
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink/60 hover:text-soil-600"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-field-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-field-800"
            >
              Log in
            </Link>
          )}
        </div>

        <button className="p-2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-field-100 bg-paper px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/browse" className={navLinkCls} onClick={() => setOpen(false)}>Browse</NavLink>
            <NavLink to="/natural-farming" className={navLinkCls} onClick={() => setOpen(false)}>Natural Farming</NavLink>
            <NavLink to="/about" className={navLinkCls} onClick={() => setOpen(false)}>About</NavLink>
            <NavLink to="/contact" className={navLinkCls} onClick={() => setOpen(false)}>Contact</NavLink>
            {isAuthenticated ? (
              <>
                <NavLink to="/chat" className={navLinkCls} onClick={() => setOpen(false)}>Messages</NavLink>
                {isAdmin && <NavLink to="/admin" className={navLinkCls} onClick={() => setOpen(false)}>Admin</NavLink>}
                {isSeller && <NavLink to="/seller" className={navLinkCls} onClick={() => setOpen(false)}>Seller dashboard</NavLink>}
                <NavLink to="/dashboard" className={navLinkCls} onClick={() => setOpen(false)}>My account</NavLink>
                <button onClick={handleLogout} className="text-left text-sm font-medium text-soil-600">
                  Log out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="w-fit rounded-lg bg-field-700 px-4 py-2 text-sm font-semibold text-white"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

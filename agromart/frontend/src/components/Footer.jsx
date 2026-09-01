import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-field-100 bg-field-900 text-field-100">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-wheat-400 text-field-900">
              <Sprout size={20} />
            </span>
            <span className="font-display text-xl font-semibold text-white">AgroMart</span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-field-200">
            A direct line between the people who grow India's food and the people who supply it —
            seeds, tools, equipment, and natural farming inputs, no middlemen.
          </p>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wide text-wheat-300">Explore</h4>
          <ul className="mt-4 space-y-2 text-sm text-field-200">
            <li><Link to="/browse" className="hover:text-white">Browse products</Link></li>
            <li><Link to="/natural-farming" className="hover:text-white">Natural farming</Link></li>
            <li><Link to="/login" className="hover:text-white">Sell on AgroMart</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wide text-wheat-300">Company</h4>
          <ul className="mt-4 space-y-2 text-sm text-field-200">
            <li><Link to="/about" className="hover:text-white">About us</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wide text-wheat-300">How it works</h4>
          <p className="mt-4 text-sm leading-relaxed text-field-200">
            AgroMart is a marketplace, not a middleman. We don't process orders or payments —
            we help you find each other, see contact details, and chat directly to close the deal.
          </p>
        </div>
      </div>
      <div className="border-t border-field-800 py-5 text-center text-xs text-field-300">
        © {new Date().getFullYear()} AgroMart. Built for the farmers and sellers of India.
      </div>
    </footer>
  );
}

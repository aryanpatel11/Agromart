import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import Banner from '../components/Banner';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    // AgroMart doesn't run its own mail server for this demo build — this
    // opens the user's mail client pre-filled with what they wrote so the
    // form is fully functional without extra backend wiring.
    const subject = encodeURIComponent(`AgroMart contact form — ${form.name || 'Website visitor'}`);
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name} <${form.email}>`);
    window.location.href = `mailto:support@agromart.example?subject=${subject}&body=${body}`;
    setSent(true);
  }

  const inputCls =
    'w-full rounded-lg border border-field-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-field-500 focus:ring-1 focus:ring-field-500';

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-4xl font-semibold text-ink">Contact us</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/60">
        Questions about buying, selling, or your account? Send us a note and we'll get back to you.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-[280px_1fr]">
        <div className="space-y-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-field-100 text-field-700">
              <Mail size={16} />
            </span>
            <div>
              <p className="text-sm font-medium text-ink">Email</p>
              <p className="text-sm text-ink/60">support@agromart.example</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-field-100 text-field-700">
              <Phone size={16} />
            </span>
            <div>
              <p className="text-sm font-medium text-ink">Phone</p>
              <p className="text-sm text-ink/60">+91 00000 00000</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-field-100 text-field-700">
              <MapPin size={16} />
            </span>
            <div>
              <p className="text-sm font-medium text-ink">Address</p>
              <p className="text-sm text-ink/60">Ahmedabad, Gujarat, India</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-field-100 bg-white p-6">
          {sent && <Banner tone="success">Thanks — your mail app should have opened with your message ready to send.</Banner>}
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Your name</label>
            <input name="name" required value={form.name} onChange={handleChange} className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Email</label>
            <input type="email" name="email" required value={form.email} onChange={handleChange} className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Message</label>
            <textarea name="message" required rows={5} value={form.message} onChange={handleChange} className={inputCls} />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-field-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-field-800"
          >
            <Send size={15} /> Send message
          </button>
        </form>
      </div>
    </div>
  );
}

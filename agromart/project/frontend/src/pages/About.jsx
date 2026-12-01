import React from 'react';
import { Handshake, MessageCircle, ShieldCheck, Sprout } from 'lucide-react';

const VALUES = [
  { icon: Handshake, title: 'No middlemen', desc: 'We connect buyers and sellers directly. AgroMart never touches your order, pricing, or payment.' },
  { icon: ShieldCheck, title: 'Verified people', desc: 'Every account is verified by phone or email before they can list or contact anyone.' },
  { icon: MessageCircle, title: 'Talk it out', desc: 'Built-in chat means you can negotiate, ask questions, and arrange delivery without leaving the app.' },
];

export default function About() {
  return (
    <div>
      <section className="bg-field-800 bg-rows">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-wheat-400 text-field-900">
            <Sprout size={26} />
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold text-white">About AgroMart</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-field-100">
            AgroMart is a mediator, not a marketplace with a cart. We exist to make it easy for
            farmers to find the seeds, tools, equipment and natural farming inputs they need — and
            for the sellers of those things to find buyers — by putting a good search, honest
            listings and a direct line of contact between them.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border border-field-100 bg-white p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-field-100 text-field-700">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">Why we started</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">
              Farmers often rely on word-of-mouth or a single local shop to find seeds, equipment and
              inputs — even when a better price or a closer seller exists just a few villages away.
              At the same time, small sellers of tools and natural farming preparations struggle to
              reach buyers outside their immediate area. AgroMart closes that gap with a simple,
              searchable directory built around location.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">What we don't do</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">
              We deliberately stay out of orders, carts, payments and logistics. AgroMart's job ends
              at making a good match and giving both sides what they need to talk directly — contact
              details and in-app chat. What happens after that is between you and the person on the
              other side of the listing.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

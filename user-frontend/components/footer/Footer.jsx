"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Heart, Mail, MapPin } from "lucide-react";

const COPYRIGHT_YEAR = 2026;

const footerLinks = {
  Explore: [
    { label: "Browse stays", href: "/#properties" },
    { label: "Your favorites", href: "/favorites" },
    { label: "My bookings", href: "/bookings" },
  ],
  Hosting: [
    { label: "Become a host", href: "/host/apply" },
    { label: "Host workspace", href: "/host/dashboard" },
  ],
};

export default function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/host/dashboard")) return null;

  return (
    <footer className="mt-16 bg-[#24171d] text-white">
      <div className="mx-auto max-w-[1600px] px-5 pb-7 pt-12 sm:px-8 sm:pt-16 lg:px-12">
        <div className="grid gap-10 border-b border-white/12 pb-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.8fr_1.1fr] lg:gap-12">
          <div className="max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb3c7]"
              aria-label="EscapeRental home"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-[#DA1249] text-lg font-bold shadow-lg shadow-[#DA1249]/20">
                E
              </span>
              <span className="text-xl font-bold tracking-tight">
                Escape<span className="text-[#ff8dab]">Rental</span>
              </span>
            </Link>
            <p className="mt-5 text-sm leading-6 text-white/70">
              Find a place to slow down, spend time together, and make your next
              getaway feel like yours.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-white/55">
              <MapPin size={14} className="text-[#ff8dab]" aria-hidden="true" />
              Stays for the moments worth getting away for
            </p>
          </div>

          {Object.entries(footerLinks).map(([heading, links]) => (
            <nav key={heading} aria-label={heading}>
              <h2 className="text-sm font-semibold tracking-wide text-white">
                {heading}
              </h2>
              <ul className="mt-4 space-y-3">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-white/65 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb3c7]"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="text-sm font-semibold tracking-wide text-white">
              Need a hand?
            </h2>
            <p className="mt-4 text-sm leading-6 text-white/65">
              Get in touch about a booking, your account, or hosting a stay.
            </p>
            <a
              href="mailto:support@escaperental.com"
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#ff8dab] hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb3c7]"
            >
              <Mail size={16} aria-hidden="true" />
              Contact support
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {COPYRIGHT_YEAR} EscapeRental. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            Made for finding your next escape
            <Heart size={13} className="fill-[#ff8dab] text-[#ff8dab]" aria-hidden="true" />
          </p>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { ArrowRight, Compass, Heart, House, ShieldCheck } from "lucide-react";

const values = [
  {
    icon: Compass,
    title: "Find a stay that fits",
    description:
      "Explore stays by destination, category, price, amenities, and guest needs, then open a listing for its full details.",
  },
  {
    icon: ShieldCheck,
    title: "Book with clear details",
    description:
      "Review dates, guest counts, nightly pricing, and the host’s cancellation policy before confirming a reservation.",
  },
  {
    icon: House,
    title: "Make room for hosts",
    description:
      "Hosts can submit a place for review and manage approved listings through their host workspace.",
  },
];

export const metadata = {
  title: "About EscapeRental",
  description: "Learn how EscapeRental helps guests find stays and hosts share their spaces.",
};

export default function AboutPage() {
  return (
    <main className="min-h-[70vh] bg-[#fffafc]">
      <section className="relative overflow-hidden bg-[#281820] px-5 py-20 text-white sm:py-28">
        <div className="absolute -right-20 -top-28 size-80 rounded-full bg-[#DA1249]/25 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#ff9bb5]">About EscapeRental</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">
            A good escape starts with a place that feels right.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
            EscapeRental brings guests and property hosts together. Discover a stay for a quiet weekend, a family trip, or a change of scenery—and get the details you need before you book.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/#properties" className="inline-flex items-center gap-2 rounded-xl bg-[#DA1249] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#bf103f]">
              Explore stays <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/host/apply" className="rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
              Become a host
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DA1249]">How it works</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#29242a] sm:text-4xl">
            One place to discover, book, and host.
          </h2>
        </div>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {values.map(({ icon: Icon, title, description }) => (
            <article key={title} className="rounded-2xl border border-[#eee4e9] bg-white p-6 shadow-[0_12px_35px_-28px_rgba(41,20,30,0.35)]">
              <span className="grid size-11 place-items-center rounded-xl bg-[#fff0f4] text-[#c31547]">
                <Icon size={21} aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-[#29242a]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#68616a]">{description}</p>
            </article>
          ))}
        </div>
        <p className="mt-8 flex items-center gap-2 text-sm text-[#68616a]">
          <Heart size={16} className="fill-[#DA1249] text-[#DA1249]" aria-hidden="true" />
          Thoughtful stays, clear choices, and a little more room to get away.
        </p>
      </section>
    </main>
  );
}

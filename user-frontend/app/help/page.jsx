import Link from "next/link";
import { ArrowRight, CalendarCheck, CreditCard, Mail, ShieldQuestion } from "lucide-react";

const questions = [
  {
    question: "How do I book a stay?",
    answer:
      "Choose a property, select available check-in and check-out dates, set your guest count, and review the price and cancellation policy before continuing to payment.",
  },
  {
    question: "Where can I manage a booking?",
    answer:
      "Open Bookings from the navbar or your account menu. Select a reservation to see its dates, guest details, payment status, host contact, and available actions.",
  },
  {
    question: "Can I cancel a booking?",
    answer:
      "Eligible pending or confirmed stays can be cancelled before check-in. The property’s cancellation policy determines any refund; its estimate is shown before you confirm. Refunds may remain pending while the payment provider processes them.",
  },
  {
    question: "What if my payment is still pending?",
    answer:
      "Check the payment status in your booking details. Do not share your card details or payment credentials by email. If your bank shows a charge but the booking is not confirmed, contact support with your booking reference.",
  },
  {
    question: "How can I host a property?",
    answer:
      "Start a host application and submit your property details. After the application is reviewed, approved hosts can manage their listings in the host workspace.",
  },
];

export const metadata = {
  title: "Help and Support | EscapeRental",
  description: "Help with EscapeRental bookings, payments, cancellations, and hosting.",
};

export default function HelpPage() {
  return (
    <main className="min-h-[70vh] bg-[#fffafc] px-5 py-12 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <header className="rounded-3xl bg-[#281820] px-6 py-10 text-white sm:px-10 sm:py-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff9bb5]">EscapeRental support</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">How can we help?</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70 sm:text-base">
            Find answers about stays, reservations, payments, and hosting. For help with a specific reservation, include its booking reference when you contact us.
          </p>
          <a href="mailto:support@escaperental.com" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#DA1249] px-4 py-3 text-sm font-semibold transition hover:bg-[#bf103f]">
            <Mail size={17} aria-hidden="true" /> Contact support <ArrowRight size={15} aria-hidden="true" />
          </a>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
          <section aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-2xl font-semibold text-[#29242a]">Frequently asked questions</h2>
            <div className="mt-5 divide-y divide-[#eee4e9] rounded-2xl border border-[#eee4e9] bg-white px-5">
              {questions.map(({ question, answer }) => (
                <details key={question} className="group py-5">
                  <summary className="cursor-pointer list-none pr-8 text-sm font-semibold text-[#29242a] marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#DA1249]">
                    <span className="flex items-center justify-between gap-3">
                      {question}
                      <span className="text-lg text-[#DA1249] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                    </span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-[#68616a]">{answer}</p>
                </details>
              ))}
            </div>
          </section>

          <aside className="space-y-4">
            <InfoCard icon={CalendarCheck} title="Manage a stay" href="/bookings" linkText="View my bookings">
              See reservation details and available actions from your bookings page.
            </InfoCard>
            <InfoCard icon={CreditCard} title="Payment questions" href="mailto:support@escaperental.com" linkText="Email support">
              Include your booking reference. Never send passwords or payment credentials.
            </InfoCard>
            <InfoCard icon={ShieldQuestion} title="Hosting help" href="/host/apply" linkText="Host with us">
              Start an application to share your property with guests.
            </InfoCard>
          </aside>
        </div>
      </div>
    </main>
  );
}

function InfoCard({ icon: Icon, title, href, linkText, children }) {
  const external = href.startsWith("mailto:");
  return (
    <section className="rounded-2xl border border-[#eee4e9] bg-white p-5">
      <Icon size={20} className="text-[#c31547]" aria-hidden="true" />
      <h2 className="mt-3 font-semibold text-[#29242a]">{title}</h2>
      <p className="mt-1 text-sm leading-5 text-[#68616a]">{children}</p>
      {external ? (
        <a href={href} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#a30d39] hover:underline">{linkText}<ArrowRight size={14} aria-hidden="true" /></a>
      ) : (
        <Link href={href} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#a30d39] hover:underline">{linkText}<ArrowRight size={14} aria-hidden="true" /></Link>
      )}
    </section>
  );
}

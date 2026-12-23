import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import ContactForm from "@/components/ContactForm";
import { site, images, round, reserveCta } from "@/lib/site";

// This page was "Reserve / Contact" and tried to be both. It is the contact
// page. Reserving happens on /reserve, which has the sizes, the cost and the
// checkout, and this page points there once instead of half-doing it.
export const metadata = {
  title: "Contact",
  description:
    "Questions about an order, pickup, eggs or buying in bulk? Send Chism Chicken Ranch a message or email us, and we will get back to you.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="let's talk"
        title="Get in"
        accent="touch"
        subtitle="A question about an order, pickup, eggs or buying in bulk? Send us a note and we will get back to you."
        image={images.pasture}
      />

      <div className="section grid gap-10 py-16 lg:grid-cols-[1.3fr_1fr]">
        <div className="reveal">
          <ContactForm />
        </div>

        <aside className="reveal space-y-5">
          <div className="card p-6">
            <h2 className="font-serif text-xl font-semibold text-ink">Prefer to reach out directly?</h2>
            <div className="mt-4 space-y-3">
              {/* The address is written out, not hidden behind "Email us". A
                  mailto link does nothing on a computer with no mail program
                  set up, and then there was no address anywhere on this page
                  to copy.

                  A "Pay / Reserve with Venmo" button stood above this. It had
                  no amount and no order behind it, and the client's own note
                  (see the comment in app/page.js) was that Venmo belongs at
                  checkout, where it sits beside the deposit figure. */}
              <a href={`mailto:${site.email}`} className="flex items-center justify-between gap-3 rounded-xl bg-paper-dark px-5 py-4 font-semibold text-ink transition-colors hover:bg-wheat/40">
                <span className="min-w-0">
                  <span className="block text-xs font-bold uppercase tracking-wider text-ink-soft">Email</span>
                  {/* overflow-wrap: anywhere, so the address may break
                      mid-word. A 27-character address with no spaces was
                      wider than a 320px phone and pushed the whole page
                      sideways. */}
                  <span className="block [overflow-wrap:anywhere]">{site.email}</span>
                </span>
                <span aria-hidden>→</span>
              </a>
            </div>
            <div className="mt-5 border-t border-ink/10 pt-5">
              <p className="text-sm font-semibold text-ink">Where we are</p>
              <p className="mt-1 text-sm text-ink-soft">{site.location}<br />{site.region}</p>
            </div>
            <div className="mt-5 flex gap-3">
              <Social href={site.socials.facebook} label="Facebook"><path d="M14 9h3V6h-3c-1.7 0-3 1.3-3 3v2H9v3h2v6h3v-6h2.5l.5-3H14V9.5c0-.3.2-.5.5-.5H14z" /></Social>
              <Social href={site.socials.instagram} label="Instagram"><path d="M12 8.5A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 0 0 12 8.5zm0 2A1.5 1.5 0 1 1 12 13.5 1.5 1.5 0 0 1 12 10.5zM16.5 7a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zm0 2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1H7z" /></Social>
              <Social href={site.socials.youtube} label="YouTube"><path d="M21 8.5c-.2-1.1-.9-1.9-2-2.1C17.2 6 12 6 12 6s-5.2 0-7 .4c-1.1.2-1.8 1-2 2.1C3 10.3 3 12 3 12s0 1.7.2 3.5c.2 1.1.9 1.9 2 2.1 1.8.4 7 .4 7 .4s5.2 0 7-.4c1.1-.2 1.8-1 2-2.1.2-1.8.2-3.5.2-3.5s0-1.7-.4-3.5zM10 15V9l5 3-5 3z" /></Social>
            </div>
          </div>

          {/* The way to reserve, said once and pointed at the page that does it.
              This box used to say a message here would "secure your
              reservation", which is what the checkout is for. */}
          <div className="rounded-2xl bg-wheat/25 p-6 ring-1 ring-wheat/50">
            {round.open ? (
              <>
                <p className="font-serif text-lg font-semibold text-ink">Ready to reserve?</p>
                <p className="mt-2 text-sm text-ink-soft">
                  You can reserve online in a couple of minutes. A $
                  {site.pricing.deposit.toFixed(2)} deposit per bird holds your
                  place in round {round.number}.
                </p>
              </>
            ) : (
              <>
                <p className="font-serif text-lg font-semibold text-ink">Round {round.number} is closed.</p>
                <p className="mt-2 text-sm text-ink-soft">
                  Tell us in the form that you want birds from the next round
                  and we will let you know the day it opens.
                </p>
              </>
            )}
            {round.open && (
              <Link href={reserveCta.href} className="btn-primary mt-4">{reserveCta.label}</Link>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

// These open Facebook, Instagram and YouTube in a new tab, and the label says
// so. A new tab is a surprise to somebody who cannot see it open, and the
// Back button will not bring them home from it.
function Social({ href, label, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`} className="grid h-11 w-11 place-items-center rounded-full bg-barn text-cream transition-colors hover:bg-terracotta">
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">{children}</svg>
    </a>
  );
}

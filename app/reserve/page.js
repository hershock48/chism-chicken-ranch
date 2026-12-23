import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import ReserveStore from "@/components/ReserveStore";
import { images, site, round, reserveOptions } from "@/lib/site";

// The description named "early October" as typed words, so the search result
// went on promising an October pickup whatever the round constant said. It
// reads the round now, and says so when the round is closed.
export const metadata = {
 title: "Reserve Birds",
 description: round.open
 ? `Pre-order pasture-raised chicken from Chism Chicken Ranch for pickup ${round.pickupShort}. Pay your $6.50-per-bird deposit by card, then pay the balance by actual weight at pickup.`
 : `Round ${round.number} at Chism Chicken Ranch is closed. See how reserving pasture-raised chicken works and ask to hear when the next round opens.`,
 alternates: { canonical: "/reserve" },
};

const steps = [
 { n: "1", t: "Pay your deposit", d: "A $6.50-per-bird deposit reserves your birds and starts them from the hatchery." },
 { n: "2", t: "We raise them", d: "Small-batch, on pasture, Non-GMO fed, humanely butchered at ~8 weeks." },
 { n: "3", t: "Pick up & pay balance", d: "Collect your birds fresh and pay the remaining ~$6.50/lb by actual weight." },
];

export default function ReservePage() {
 // The eyebrow used to read `new Date().getFullYear() + 1`, which printed
 // "taking orders for 2027" on a page selling birds for this October, and
 // printed it from the build rather than from today. Both halves wrong. It
 // reads from the round constant now.
 return (
 <>
 <PageHeader
 eyebrow={round.open ? `round ${round.number} · pickup ${round.pickupShort}` : `round ${round.number} is closed`}
 title="Reserve your"
 accent="birds"
 subtitle={
 round.open
 ? `Pre-order pasture-raised chicken for pickup ${round.pickupWindow}. Choose your size, see what it will cost, and hold your birds with a deposit.`
 : "We are between rounds. Here is how reserving works, and how to hear the day the next round opens."
 }
 image={images.hero}
 />

 <div className="section py-16">
 <div className="reveal">
 <ReserveStore />
 </div>

 {/* How the deposit works */}
 <div className="mt-14 grid gap-6 sm:grid-cols-3">
 {steps.map((s) => (
 <div key={s.n} className="reveal flex gap-4">
 <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full bg-terracotta font-serif text-sm font-bold text-cream">
 {s.n}
 </span>
 <div>
 <h3 className="font-serif text-lg font-semibold text-ink">{s.t}</h3>
 <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.d}</p>
 </div>
 </div>
 ))}
 </div>

 {/* Reassurance / alternatives */}
 <div className="reveal mt-12 rounded-2xl border border-ink/10 bg-cream p-6 text-sm leading-relaxed text-ink-soft sm:p-8">
 <p>
 <strong className="font-semibold text-ink">Good to know:</strong> the
 deposit is non-refundable, we use it to buy your chicks and their
 starter feed. Final price is by actual weight at pickup. Broilers run{" "}
 {reserveOptions[0].weight} dressed and roasters {reserveOptions[1].weight},
 so at ${site.pricing.perPound.toFixed(2)} a pound a single bird works out
 somewhere between $
 {Math.round(reserveOptions[0].minWeight * site.pricing.perPound)} and $
 {Math.round(reserveOptions[1].maxWeight * site.pricing.perPound)}.
 {round.pickupConfirmed || !round.open
 ? ""
 : " Pickup is planned for " +
 round.pickupWindow +
 ", and we will call you with the exact date once processing is scheduled."}{" "}
 {/* Underlined, because colour was the only thing marking these as
     links inside a paragraph, and .tap because they were 17px tall. The
     Venmo link opens a new tab and now says so. */}
 {/* Not shown while the round is closed: a Venmo link under a notice
     that says no deposits are being taken would be taking one anyway. */}
 {round.open && (
 <>
 Prefer to pay another way?{" "}
 <Link href="/contact" className="tap font-semibold text-terracotta underline underline-offset-4">
 Message us
 </Link>{" "}
 or{" "}
 <a href={site.venmo} target="_blank" rel="noopener noreferrer" className="tap font-semibold text-terracotta underline underline-offset-4">
 pay by Venmo<span className="sr-only"> (opens in a new tab)</span>
 </a>
 .
 </>
 )}
 </p>
 {/* This page is where the hero's main call to action lands, and it had no
     route to wholesale at all: the old copy above mentioned buying in bulk
     for a restaurant or farm store and then sent those people to a contact
     form, past the page built for them. Split out and pointed at
     /wholesale, since a buyer who has read this far is exactly the one the
     client did not want sifting through retail. */}
 <p className="mt-4 border-t border-ink/10 pt-4">
 Buying in bulk for a restaurant, farm store or co-op?{" "}
 <Link href="/wholesale" className="tap font-semibold text-terracotta underline underline-offset-4">
 See wholesale
 </Link>
 .
 </p>
 </div>
 </div>
 </>
 );
}

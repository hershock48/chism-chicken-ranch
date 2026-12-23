import PageHeader from "@/components/PageHeader";
import ReservationCalculator from "@/components/ReservationCalculator";
import { images, site, birdCost } from "@/lib/site";

export const metadata = {
 title: "How It Works",
 description:
 `Reserve your pasture-raised chickens from ${site.short} in a few simple steps, pre-purchase with a deposit, then pick up fresh or ask about delivery.`,
 alternates: { canonical: "/how-it-works" },
};

// Step 1 used to be "Contact us: fill out the contact form", from before the
// site had a checkout. It sent people to a form and a wait when they could
// reserve on the spot. Step 2 said "Reserve for spring and summer", which was
// only true for part of the year. And the last step priced a bird at "roughly
// $28", one figure for birds that run from the smallest broiler to the
// largest roaster. All three now say what the reserve page says.
const steps = [
 { title: "Reserve online", body: "Choose broilers or roasters and how many on the Reserve page, and leave a phone number. It takes a couple of minutes." },
 { title: "Pay your deposit", body: `A $${site.pricing.deposit.toFixed(2)}-per-bird deposit, paid by card, starts your bird from the hatchery and holds your place in the batch.` },
 { title: "Small-batch care", body: "We raise our birds in small batches, from their first days in the brooder to their time on pasture, so each one gets real attention." },
 { title: "Pasture-raised excellence", body: "Out on pasture, the birds roam in fresh air and sunshine with Non-GMO feed, clean water, and plenty of room to peck and scratch." },
 { title: "Humane butchering", body: "Around 8 weeks, the birds are humanely butchered. We handle transport so the process is stress-free for you and the birds." },
 { title: "Pickup or delivery", body: "Come collect your birds packaged and ready to freeze or refrigerate, or ask us about delivery. Fresh, local, and convenient." },
 { title: "Pay by weight", body: `At pickup you pay the balance by actual weight, about $${site.pricing.perPound.toFixed(2)} a pound. One bird comes to somewhere between $${birdCost.min} and $${birdCost.max} depending on its size, less the deposit you already paid.` },
];

export default function HowItWorksPage() {
 return (
 <>
 <PageHeader
 eyebrow="reserve your birds"
 title="How it"
 accent="works"
 subtitle="From your reservation to a freezer full of wholesome poultry, here's the whole journey, step by step."
 image={images.howItWorks}
 />

 <div className="section grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr]">
 <ol className="relative space-y-8 border-l-2 border-wheat pl-8">
 {steps.map((s, i) => (
 <li key={s.title} className="reveal relative">
 <span className="absolute -left-[42px] grid h-8 w-8 place-items-center rounded-full bg-terracotta font-serif text-sm font-bold text-cream ring-4 ring-paper">
 {i + 1}
 </span>
 <h3 className="font-serif text-xl font-semibold text-ink">{s.title}</h3>
 <p className="mt-1.5 leading-relaxed text-ink-soft">{s.body}</p>
 </li>
 ))}
 </ol>

 <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
 <ReservationCalculator />
 <div className="rounded-2xl border border-terracotta/25 bg-terracotta/5 p-5 text-sm leading-relaxed text-terracotta-dark">
 <strong className="font-semibold">Please note:</strong> the deposit is
 non-refundable. We use it to purchase your birds from the hatchery and
 the feed to get them started.
 </div>
 {/* A "Start your reservation" button stood here, directly under the
     estimator's own "Reserve 4 birds" button: two buttons to one page, a
     thumb apart, and only one of them remembered what had been chosen. */}
 </div>
 </div>
 </>
 );
}

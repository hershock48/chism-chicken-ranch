import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import FaqAccordion from "@/components/FaqAccordion";
import { images, site, round, reserveOptions, birdCost, reserveCta } from "@/lib/site";

export const metadata = {
 title: "FAQ",
 description:
 "How reserving, the deposit, pickup and payment work at Chism Chicken Ranch, and how we feed and raise our pasture-raised chickens.",
 alternates: { canonical: "/faq" },
};

const deposit = `$${site.pricing.deposit.toFixed(2)}`;
const perPound = `$${site.pricing.perPound.toFixed(2)}`;
const [broiler, roaster] = reserveOptions;

// The page had six questions and every one was about the birds: feed, breed,
// red spots in an egg. Not one covered what somebody about to pay a deposit
// wants to know, which is what it costs, whether the deposit comes back, when
// pickup is and how to pay. Those answers existed, scattered across the
// reserve page's fine print and the How It Works steps. They are gathered
// here, first, and every figure is read from lib/site.js so this page cannot
// drift from the checkout.
const ordering = [
 round.open
 ? {
 q: "How do I reserve birds?",
 a: `Choose broilers or roasters and how many on the Reserve page, and leave your name and a phone number. A ${deposit} deposit per bird, paid by card, holds them in round ${round.number}. It takes a couple of minutes.`,
 link: reserveCta,
 }
 : {
 q: "How do I reserve birds?",
 a: `Round ${round.number} is closed, so we are not taking deposits right now. Send us a note and we will tell you the day the next round opens. When it does, you choose a size and a number online and hold them with a ${deposit} deposit per bird.`,
 link: reserveCta,
 },
 {
 q: "What does a bird cost?",
 a: `About ${perPound} a pound, by the actual weight of the birds you pick up. Broilers run ${broiler.weight} and roasters ${roaster.weight} after processing, so one bird comes to somewhere between $${birdCost.min} and $${birdCost.max}. Your deposit comes off that total.`,
 },
 {
 q: "Is the deposit refundable?",
 a: "No. We use it to buy your chicks from the hatchery and the feed to get them started, so it cannot be returned once it is paid.",
 },
 // Only while a round is open. A closed round's pickup window is in the past
 // or belongs to somebody else's order, and the next one is not set yet.
 ...(round.open
 ? [
 {
 q: "When is pickup?",
 a:
 `Pickup for round ${round.number} is planned for ${round.pickupWindow}.` +
 (round.pickupConfirmed
 ? ""
 : " The exact date is set once processing is scheduled, and we call everyone who reserved."),
 },
 ]
 : []),
 {
 q: "How do I pay?",
 a: "The deposit is paid by card when you reserve, through Square. The balance is due when you pick up your birds, by their actual weight.",
 },
 {
 q: "Do you deliver?",
 a: "Ask us. Send a note with where you are and we will tell you what we can do.",
 link: { href: "/contact", label: "Contact us" },
 },
 {
 q: "How do I buy eggs?",
 a: "Eggs are seasonal and supply is limited. Send us a note and we will tell you what we have right now.",
 link: { href: "/contact?topic=eggs", label: "Ask about eggs" },
 },
 {
 q: "Do you sell to restaurants and stores?",
 a: "Yes. The wholesale page has the details and a short inquiry form.",
 link: { href: "/wholesale", label: "See wholesale" },
 },
];

const birds = [
 { q: "What type of feed do you feed your chickens?", a: "We feed a meat-bird ration with 28% protein from our local feed mill, along with all the grass and bugs the chickens find while living on pasture." },
 { q: "Where do you get your chicks from?", a: "We do our best to source our birds from a Michigan hatchery, Townline in Zeeland, MI." },
 { q: "What breed are the chickens?", a: "We raise Cornish Cross Rock. It's the same variety you'd buy at the grocery store, the difference is entirely in how they're raised." },
 // Was "around 4.5 lb after butcher", the single average the checkout stopped
 // quoting in August. Same two ranges as the reserve page now.
 { q: "How much does my chicken weigh?", a: `Broilers run ${broiler.weight} and roasters ${roaster.weight} after processing. Birds are sorted by size once they are dressed, so yours will land somewhere in the range you chose.` },
 { q: "Why are there red spots in my egg?", a: "These are typically caused by a ruptured blood vessel in the hen's ovary or oviduct during egg formation. The egg is still completely safe to eat." },
 { q: "Why is some of the meat green?", a: "This happens from time to time and the meat is not rotten or unsafe. It's a condition called Green Muscle Disease, when a muscle grows too large to get enough blood supply, it can turn green from lack of oxygen. It's still considered safe to eat." },
];

const faqJsonLd = {
 "@context": "https://schema.org",
 "@type": "FAQPage",
 mainEntity: [...ordering, ...birds].map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function FaqPage() {
 return (
 <>
 {/* The less-than escape keeps a stray closing tag in an answer from ending
     the script block early. */}
 <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
 <PageHeader
 eyebrow="good to know"
 title="Frequently Asked"
 accent="Questions"
 subtitle="How ordering and pickup work, and how we raise and prepare our birds."
 image={images.faq}
 />

 <div className="section grid gap-10 py-16 lg:grid-cols-[1.6fr_1fr]">
 <div className="space-y-10">
 <section className="reveal">
 <h2 className="mb-4 font-serif text-2xl font-semibold text-ink">Ordering and pickup</h2>
 <FaqAccordion items={ordering} openFirst />
 </section>
 <section className="reveal">
 <h2 className="mb-4 font-serif text-2xl font-semibold text-ink">About the birds</h2>
 <FaqAccordion items={birds} />
 </section>
 </div>

 <aside className="reveal lg:sticky lg:top-24 lg:self-start">
 <div className="card overflow-hidden">
 <img src={images.faq} alt="Pasture-raised birds at Chism Chicken Ranch" className="h-48 w-full object-cover" />
 <div className="p-6">
 <h2 className="font-serif text-xl font-semibold text-ink">Still have a question?</h2>
 <p className="mt-2 text-sm text-ink-soft">We&apos;re happy to help. Send us a note and we&apos;ll get back to you.</p>
 <Link href="/contact" className="btn-primary mt-4 w-full">Contact us</Link>
 </div>
 </div>
 </aside>
 </div>
 </>
 );
}

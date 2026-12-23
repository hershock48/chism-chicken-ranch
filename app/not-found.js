import Link from "next/link";
import { reserveCta } from "@/lib/site";

// The page for an address that is not on the site.
//
// There was none, so a mistyped link or an old printed address got the
// framework's own screen: white "404" on solid black between this site's
// header and footer, with the home page's title in the tab and nothing to
// tap. This says what happened in a sentence and offers the four places a
// visitor was most likely headed. The business card QR is the case that
// matters most here, because nobody has read the address off it yet (see the
// README), so some of the people arriving on this page are holding the card.
export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

const places = [
  { href: reserveCta.href, label: reserveCta.label, note: "Pasture-raised chicken, reserved with a deposit." },
  { href: "/products", label: "Products", note: "Meat chickens and seasonal eggs." },
  { href: "/wholesale", label: "Wholesale", note: "For restaurants, farm stores and co-ops." },
  { href: "/contact", label: "Contact us", note: "Ask a question and we will get back to you." },
];

export default function NotFound() {
  return (
    <div className="section py-20 sm:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <span className="eyebrow justify-center">page not found</span>
        <h1 className="mt-4 display text-4xl text-ink sm:text-5xl">
          We can&apos;t find that page.
        </h1>
        <p className="mt-4 leading-relaxed text-ink-soft">
          The link may be old, or the address may have a typo in it. Here is
          where most people are headed.
        </p>
      </div>

      <ul className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
        {places.map((p) => (
          <li key={p.href}>
            <Link href={p.href} className="card card-hover block p-6">
              <span className="font-serif text-xl font-semibold text-ink">{p.label}</span>
              <span className="mt-1 block text-sm text-ink-soft">{p.note}</span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-10 text-center">
        <Link href="/" className="btn-secondary">Back to the home page</Link>
      </p>
    </div>
  );
}

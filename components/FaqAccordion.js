import Link from "next/link";

// Questions that open and close, built on the browser's own <details>.
//
// This was a scripted accordion: buttons, one open at a time, the rest folded
// shut with CSS. Three things were wrong with it. With the script blocked or
// still loading, only the first answer could ever be read, because nothing but
// the script could open the others. Opening one question closed the one you
// were reading, so two answers could not be compared. And a folded answer was
// only hidden from the eye, so a screen reader read every "closed" answer
// anyway while being told each one was collapsed.
//
// <details> does all of it without a line of JavaScript: Enter and Space work,
// a closed answer is closed for everybody, any number can be open, and the
// browser's find-on-page opens the answer it finds a match in.
export default function FaqAccordion({ items, openFirst = false }) {
  return (
    <div className="divide-y divide-ink/10 overflow-hidden rounded-2xl bg-cream shadow-soft ring-1 ring-ink/[0.06]">
      {items.map((item, i) => (
        <details key={item.q} className="group" open={openFirst && i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-paper-dark/40 [&::-webkit-details-marker]:hidden">
            <h3 className="font-serif text-lg font-medium text-ink">{item.q}</h3>
            <span
              aria-hidden="true"
              className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full bg-paper-dark text-terracotta transition-transform duration-300 group-open:rotate-45 group-open:bg-wheat/40"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
                <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </span>
          </summary>
          <div className="px-6 pb-6 leading-relaxed text-ink-soft">
            <p>{item.a}</p>
            {item.link && (
              <p className="mt-3">
                <Link href={item.link.href} className="tap font-semibold text-terracotta underline underline-offset-4">
                  {item.link.label}
                </Link>
              </p>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { nav, round, reserveCta } from "@/lib/site";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Separate from `scrolled` on purpose. The shadow wants to appear the instant
  // the page moves; this one is about whether the home page's logo masthead is
  // still on screen, so it needs the height of that band, not 8px.
  const [pastMasthead, setPastMasthead] = useState(false);
  const pathname = usePathname();
  const onHome = pathname === "/";

  useEffect(() => setOpen(false), [pathname]);
  // Escape closes the menu, the way every other menu on a phone or a laptop
  // does. Only listening while it is open keeps this off every other keypress.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      setPastMasthead(window.scrollY > 150);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 bg-paper/95 backdrop-blur transition-shadow duration-200 ${
        scrolled ? "shadow-soft" : ""
      }`}
    >
      <div className="section flex h-[70px] items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="Chism Chicken Ranch logo"
            className="h-12 w-12 rounded-full object-cover"
          />
          {/* On the home page the full logo lockup sits 40px below this, arch,
              wordmark and all, so at the top of the page the header repeating the
              name is the third time it appears inside 600px. It fades in as the
              masthead scrolls away and the header takes the branding over.

              Opacity rather than hidden, deliberately: the element stays in the
              accessibility tree and in the layout, so nothing shifts and nothing
              is lost to a screen reader. Off the home page there is no masthead,
              so it is simply always there. */}
          <span
            // lg:hidden xl:block: between 1024 and 1280 the header holds six
            // links and a button, and the name beside the logo was the thing
            // that did not fit. It wrapped onto two lines and pushed "How It
            // Works" onto two as well. The logo carries the name at that
            // width, and the words come back when there is room.
            className={`hidden whitespace-nowrap font-serif text-lg font-semibold text-ink transition-opacity duration-300 sm:block lg:hidden xl:block ${
              onHome && !pastMasthead ? "opacity-0" : "opacity-100"
            }`}
          >
            Chism Chicken Ranch
          </span>
        </Link>

        {/* aria-current plus an underline on the page you are on. The only cue
            used to be a colour change from brown to terracotta, which a screen
            reader cannot hear and plenty of eyes cannot tell apart. */}
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {nav
            .filter((i) => !["/", "/reserve"].includes(i.href))
            .map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap py-2 text-sm font-medium underline-offset-8 transition-colors hover:text-terracotta ${
                    active ? "text-terracotta underline decoration-2" : "text-ink/75"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          <Link
            href={reserveCta.href}
            aria-current={pathname === "/reserve" && round.open ? "page" : undefined}
            className="btn-primary whitespace-nowrap"
          >
            {reserveCta.label}
          </Link>
        </nav>

        <button
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-paper-dark lg:hidden"
        >
          <span className="relative block h-4 w-6">
            <span className={`absolute left-0 h-0.5 w-6 bg-current transition-all ${open ? "top-1.5 rotate-45" : "top-0"}`} />
            <span className={`absolute left-0 top-1.5 h-0.5 w-6 bg-current transition-all ${open ? "opacity-0" : "opacity-100"}`} />
            <span className={`absolute left-0 h-0.5 w-6 bg-current transition-all ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
          </span>
        </button>
      </div>

      {/* The open height was max-h-96, which is 384px, and the eight links need
          436. So the last one, Contact, was cut off below the fold of its own
          menu on every phone: the one page a visitor with a question is
          looking for. The cap is now the screen itself, less this header, and
          the list scrolls if a short phone in landscape cannot show it all.

          inert while closed. The links were only clipped, never hidden, so a
          keyboard walked through eight invisible links on its way down every
          page. */}
      <div
        id="mobile-menu"
        inert={!open}
        className={`border-t border-ink/10 bg-paper transition-[max-height] duration-300 lg:hidden ${
          open ? "max-h-[calc(100dvh_-_70px)] overflow-y-auto" : "max-h-0 overflow-hidden"
        }`}
      >
        <nav aria-label="Main" className="section flex flex-col gap-1 py-3">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-xl px-4 py-3 text-base font-medium ${
                  active ? "bg-ink text-cream" : "text-ink hover:bg-paper-dark"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

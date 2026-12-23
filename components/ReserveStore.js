"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { site, reserveOptions, round, pickup, estimate, reserveCta } from "@/lib/site";
import { postJson, phoneLooksRight, emailLooksRight } from "@/lib/forms";

const money = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

// Estimates are rounded to the dollar. Showing "$104.00 to $143.00" implies a
// precision the birds do not have, and it does not fit a 320px screen.
const rough = (n) => `$${Math.round(n)}`;
const range = (a, b) => (Math.round(a) === Math.round(b) ? rough(a) : `${rough(a)}–${rough(b)}`);

export default function ReserveStore() {
  const [option, setOption] = useState(reserveOptions[0].id);
  const [qty, setQty] = useState(2);
  const [customer, setCustomer] = useState({ name: "", phone: "", email: "" });
  const [status, setStatus] = useState("idle"); // idle | loading | fallback | error | success
  const [error, setError] = useState("");
  // Set when Square cannot be handed a computed amount, so the interface can
  // say so instead of promising a total the next screen will not show.
  const [handoff, setHandoff] = useState(null);

  // The lock against a double submit. The button is switched off while a
  // reservation is being sent, but that only takes effect once the screen has
  // redrawn, and two submits that land before the redraw both saw "idle" and
  // both went through: the farm got the same reservation twice. A ref changes
  // the instant it is set, so the second one is turned away.
  const busy = useRef(false);
  // One message per field, shown under the field it belongs to.
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("status") === "success") {
      setStatus("success");
      return;
    }
    // Arriving from the estimator with a size and a number already worked out
    // (see reserveHref in lib/site.js). Anything that is not a real size or a
    // number from 1 to 50 is ignored, so a mangled link still opens the page.
    const size = q.get("size");
    if (reserveOptions.some((o) => o.id === size)) setOption(size);
    const n = Math.round(Number(q.get("qty")));
    if (Number.isFinite(n) && n >= 1 && n <= 50) setQty(n);
  }, []);

  // Back from Square. A phone keeps this page frozen in memory while the
  // customer is on the payment screen and puts it back exactly as it was left,
  // which was mid-submit: the button read "Starting checkout" and was switched
  // off, with no way to try again short of reloading. When the page is
  // restored that way, the button comes back to life.
  useEffect(() => {
    const onShow = (e) => {
      if (e.persisted) {
        busy.current = false;
        setStatus((s) => (s === "loading" ? "idle" : s));
      }
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // Changing the selection clears a previous failure so they can retry.
  useEffect(() => {
    setStatus((s) => (s === "fallback" || s === "error" ? "idle" : s));
  }, [option, qty]);

  const selected = reserveOptions.find((o) => o.id === option);
  const est = estimate(selected, qty);

  const set = (k) => (e) => {
    setCustomer((c) => ({ ...c, [k]: e.target.value }));
    // The message goes as soon as they start fixing the field it is about.
    setFieldErrors((f) => (f[k] ? { ...f, [k]: undefined } : f));
  };

  // Checked here before anything is sent, and each problem is reported under
  // its own field. There used to be one message for everything, and it appeared
  // in the order summary: on a phone that is a full screen below the name and
  // phone boxes it was complaining about. The phone number is checked for
  // digits because it is the one thing the farm cannot do without. The pickup
  // date is not set, so every customer gets a call, and "Phone" accepted "x".
  function validate() {
    const f = {};
    if (!customer.name.trim()) f.name = "Add your name so we know who the birds are for.";
    if (!customer.phone.trim()) f.phone = "Add a phone number. We call you with the pickup date.";
    else if (!phoneLooksRight(customer.phone)) f.phone = "That number looks short. Use all ten digits, like 269 555 0123.";
    if (customer.email.trim() && !emailLooksRight(customer.email)) f.email = "That email address does not look right. You can also leave it empty.";
    return f;
  }

  async function checkout(e) {
    e?.preventDefault();
    if (busy.current) return;
    const f = validate();
    setFieldErrors(f);
    const first = ["name", "phone", "email"].find((k) => f[k]);
    if (first) {
      setStatus("idle");
      // Focus takes the screen to the field and reads its message aloud.
      document.getElementById(`res-${first}`)?.focus();
      return;
    }
    busy.current = true;
    setStatus("loading");
    setError("");

    // Record the reservation with the farm FIRST. If this fails we stop, because
    // a deposit the farm has no record of is worse than a checkout that did not
    // start. The customer can always be sent to pay; an anonymous payment cannot
    // be traced back to an order.
    // postJson never throws and always answers with a sentence written for the
    // customer. The old code showed err.message, so a phone with no signal was
    // told "Failed to fetch".
    const saved = await postJson("/api/reserve", {
      ...customer,
      optionId: selected.id,
      optionName: selected.name,
      quantity: qty,
    });
    if (!saved.ok) {
      busy.current = false;
      setStatus("error");
      setError(saved.error);
      return;
    }

    const pay = await postJson("/api/checkout", {
      optionName: selected.name,
      quantity: qty,
      customer,
    });
    if (pay.ok && pay.data.configured === false) {
      busy.current = false;
      setStatus("fallback");
      return;
    }
    if (!pay.ok || !pay.data.url) {
      // The reservation above DID go through, so say so. "Checkout failed" on
      // its own left the customer thinking nothing had happened and free to
      // send the whole thing again.
      busy.current = false;
      setStatus("error");
      setError(
        `Your reservation reached the farm, but the payment page did not open. Tap the button again to retry, or email ${site.email} and we will sort out the deposit with you.`
      );
      return;
    }
    if (pay.data.amountCarries === false) {
      // Do not silently drop them onto a page showing a different number.
      setHandoff({
        url: pay.data.url,
        perBird: pay.data.perBird ?? site.pricing.deposit,
        // Only claim the farm has the order when the reserve step says it was
        // really sent. See the note on `delivered` in /api/reserve.
        delivered: saved.data?.delivered === true,
      });
      busy.current = false;
      setStatus("handoff");
      return;
    }
    window.location.href = pay.data.url;
  }

  // A closed round shows this in place of the checkout. See round.open in
  // lib/site.js: before this, nothing on the page could say "not right now".
  if (!round.open && status !== "success") {
    return (
      <div className="rounded-2xl bg-cream p-8 text-center shadow-soft ring-1 ring-ink/[0.06]">
        <h2 className="display text-3xl text-ink">Round {round.number} is closed</h2>
        <p className="mx-auto mt-3 max-w-md text-ink-soft">
          We are not taking deposits right now. Send us a note and we will tell
          you the day the next round opens.
        </p>
        <Link href={reserveCta.href} className="btn-primary mt-6">{reserveCta.label}</Link>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div role="status" className="rounded-2xl bg-cream p-8 text-center shadow-soft ring-1 ring-ink/[0.06]">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-barn text-cream">
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" aria-hidden="true">
            <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="mt-4 display text-3xl text-ink">Deposit received, thank you!</h2>
        <p className="mt-2 text-ink-soft">
          Your birds are reserved for round {round.number}. {pickup.after} You
          will pay the balance by actual weight when you collect them.
        </p>
        <p className="mt-2 text-sm text-ink-soft">
          Square emails the receipt for your deposit. Questions?{" "}
          <a href={`mailto:${site.email}`} className="tap font-semibold text-terracotta underline">{site.email}</a>
        </p>
        <Link href="/" className="btn-secondary mt-6">Back to the home page</Link>
      </div>
    );
  }

  // A real form now. These were loose inputs beside a button, so Enter did
  // nothing at all on a page whose whole job is to be submitted, and a phone's
  // "Go" key just closed the keyboard. noValidate because the messages are
  // ours, in the farm's words, under the field; the browser's own bubbles are
  // worded differently in every browser and vanish after a few seconds.
  return (
    <form onSubmit={checkout} noValidate className="overflow-hidden rounded-2xl bg-cream shadow-soft ring-1 ring-ink/[0.06]">
      <div className="grid lg:grid-cols-2">
        {/* Configure */}
        <div className="p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Reserve pasture-raised chicken
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            Choose your size and how many birds. A {money(site.pricing.deposit)}{" "}
            deposit per bird holds your spot in round {round.number}.
          </p>

          <fieldset className="mt-6">
            <legend className="text-sm font-semibold text-ink">Choose a size</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {reserveOptions.map((o) => {
                const active = o.id === option;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setOption(o.id)}
                    aria-pressed={active}
                    className={`rounded-xl border-2 p-4 text-left transition-colors ${
                      active
                        ? "border-terracotta bg-terracotta/5"
                        : "border-ink/10 hover:border-ink/25"
                    }`}
                  >
                    <span className="flex items-center justify-between">
                      <span className="font-serif text-lg font-semibold text-ink">{o.name}</span>
                      <span aria-hidden="true" className={`grid h-5 w-5 place-items-center rounded-full border-2 ${active ? "border-terracotta bg-terracotta" : "border-ink/25"}`}>
                        {active && <span className="h-2 w-2 rounded-full bg-cream" />}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs font-bold uppercase tracking-wider text-terracotta">
                      {o.weight}
                    </span>
                    <span className="mt-1 block text-xs text-ink-soft">{o.desc}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-ink-soft">
              Weights are after processing. Birds are sorted by size once they are
              dressed, so yours will land somewhere in that range.
            </p>
          </fieldset>

          <div className="mt-6">
            <label className="text-sm font-semibold text-ink" htmlFor="qty">How many birds?</label>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Stepper value={qty} setValue={setQty} />
              {/* 40px tall, up from 24, and marked when chosen. Same shortcuts,
                  same size, as the estimator on the home page. */}
              <div className="flex flex-wrap gap-2">
                {[2, 4, 6, 10].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setQty(n)}
                    aria-label={`${n} birds`}
                    aria-pressed={qty === n}
                    className={`h-10 min-w-11 rounded-full px-3 text-sm font-bold transition-colors ${
                      qty === n ? "bg-terracotta text-cream" : "bg-paper-dark text-ink hover:bg-wheat-light"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Who to call about pickup. The date is not fixed yet, so this is not
              optional politeness, it is how the farm delivers what it just sold. */}
          <div className="mt-7 border-t border-ink/10 pt-6">
            <h3 className="text-sm font-semibold text-ink">Where do we reach you?</h3>
            <p className="mt-1 text-xs text-ink-soft">
              {pickup.reach}
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field id="res-name" label="Your name" value={customer.name} onChange={set("name")} autoComplete="name" required error={fieldErrors.name} />
              <Field id="res-phone" label="Phone" type="tel" value={customer.phone} onChange={set("phone")} autoComplete="tel" required error={fieldErrors.phone} />
              <div className="sm:col-span-2">
                <Field id="res-email" label="Email (optional)" type="email" value={customer.email} onChange={set("email")} autoComplete="email" error={fieldErrors.email} />
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="border-t border-ink/10 bg-paper p-6 sm:p-8 lg:border-l lg:border-t-0">
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-ink-soft">Order summary</h3>
          <p className="mt-2 font-serif text-lg text-ink">
            {qty} × {selected.name}{" "}
            <span className="text-ink-soft">({selected.weight})</span>
          </p>

          <dl className="mt-5 space-y-3 text-sm">
            <Row label="Deposit due now" sub="Non-refundable · secures your birds" value={money(est.depositDue)} highlight />
            <Row label="Estimated weight" sub={`${selected.minWeight}–${selected.maxWeight} lb per bird`} value={`${est.weight.min}–${est.weight.max} lb`} />
            <Row label="Estimated total" sub={`~${money(site.pricing.perPound)}/lb`} value={range(est.total.min, est.total.max)} />
            <Row label="Balance at pickup" sub="Paid by actual weight" value={range(est.balance.min, est.balance.max)} />
          </dl>

          <p className="mt-3 text-xs leading-relaxed text-ink-soft">
            An estimate, not a quote. You pay for the actual weight of the birds
            you collect, so the final figure lands somewhere in that range.
          </p>

          {status === "error" && (
            <p role="alert" className="mt-4 rounded-xl border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark">
              {error}
            </p>
          )}

          {status === "handoff" ? (
            /* Square has no computed amount for this order. Say that plainly
               here rather than letting them discover it on the payment page. */
            <div className="mt-5 rounded-xl border-2 border-wheat bg-wheat/20 p-4 text-sm text-ink-soft">
              <p className="font-semibold text-ink">
                {handoff.delivered ? "Your reservation is saved." : "One step left: your deposit."}
              </p>
              <p className="mt-1">
                One thing before you pay: Square will ask you to set the quantity
                yourself. Enter <strong className="text-ink">{qty}</strong> at{" "}
                {money(handoff.perBird)} per bird, which comes to{" "}
                <strong className="text-ink">{money(est.depositDue)}</strong>.
              </p>
              <a href={handoff.url} className="btn-primary mt-3 w-full text-center">
                Continue to Square
              </a>
              {handoff.delivered && (
                <p className="mt-2 text-xs">
                  We already have your order, so if the quantity comes through wrong
                  we will sort it out with you.
                </p>
              )}
            </div>
          ) : status === "fallback" ? (
            <div className="mt-5 rounded-xl border border-ink/10 bg-cream p-4 text-sm text-ink-soft">
              <p className="font-semibold text-ink">Card checkout is being set up.</p>
              <p className="mt-1">
                Your reservation is saved and we have your details. Send your{" "}
                {money(est.depositDue)} deposit by Venmo to confirm it.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={site.venmo} target="_blank" rel="noopener noreferrer" className="btn-venmo">Pay {money(est.depositDue)} by Venmo<span className="sr-only"> (opens in a new tab)</span></a>
                <Link href="/contact" className="btn-secondary">Message us</Link>
              </div>
            </div>
          ) : (
            <button
              type="submit"
              disabled={status === "loading"}
              aria-busy={status === "loading"}
              className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === "loading" ? "Starting checkout…" : `Reserve & pay ${money(est.depositDue)} deposit`}
            </button>
          )}

          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-soft">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            Secure checkout powered by Square
          </p>

          <noscript>
            <p className="mt-4 rounded-xl border border-ink/10 bg-cream p-4 text-sm text-ink-soft">
              This reservation form needs JavaScript.{" "}
              <Link href="/contact" className="font-semibold text-terracotta underline">
                Send us a message
              </Link>{" "}
              with the size and number of birds you want and we will reserve them
              for you.
            </p>
          </noscript>
        </div>
      </div>
    </form>
  );
}

// text-base, not text-sm. An iPhone zooms the whole page in when a field's
// text is under 16px and does not zoom back out, so the customer finished the
// form looking at a cropped screen. These were 14px.
function Field({ id, label, value, onChange, type = "text", autoComplete, required, error }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-ink">
        {label}
        {required && <span className="text-terracotta" aria-hidden="true"> *</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-1 w-full rounded-xl border-2 bg-cream px-3 py-2.5 text-base text-ink outline-none transition-colors focus:border-terracotta ${
          error ? "border-terracotta" : "border-ink/10"
        }`}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-terracotta-dark">
          {error}
        </p>
      )}
    </div>
  );
}

// The box keeps its own text while it is being typed in. It used to snap to 1
// the instant it was emptied, so clearing "2" to type "12" gave "1", then
// "112", then the cap of 50: there was no way to type a number over the old
// one. Now an empty box stays empty until they leave it, and only then falls
// back to the last real number.
function Stepper({ value, setValue }) {
  const clamp = (n) => Math.max(1, Math.min(50, n));
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  return (
    <div className="inline-flex items-center rounded-full border-2 border-ink/15">
      <button type="button" aria-label="One fewer bird" disabled={value <= 1} onClick={() => setValue((v) => clamp(v - 1))} className="grid h-11 w-11 place-items-center text-lg text-ink hover:text-terracotta disabled:opacity-40">−</button>
      <input
        id="qty"
        type="number"
        inputMode="numeric"
        min="1"
        max="50"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          const n = Math.round(Number(e.target.value));
          if (e.target.value !== "" && Number.isFinite(n) && n >= 1) setValue(clamp(n));
        }}
        onBlur={() => setText(String(value))}
        className="w-12 border-0 bg-transparent text-center font-serif text-lg font-semibold text-ink outline-none"
      />
      <button type="button" aria-label="One more bird" disabled={value >= 50} onClick={() => setValue((v) => clamp(v + 1))} className="grid h-11 w-11 place-items-center text-lg text-ink hover:text-terracotta disabled:opacity-40">+</button>
    </div>
  );
}

function Row({ label, sub, value, highlight }) {
  return (
    <div className={`flex items-end justify-between gap-4 rounded-xl px-4 py-3 ${highlight ? "bg-wheat/25 ring-1 ring-wheat" : "bg-cream"}`}>
      <dt>
        <span className="block font-semibold text-ink">{label}</span>
        <span className="block text-xs text-ink-soft">{sub}</span>
      </dt>
      <dd className="font-serif text-xl font-semibold text-ink">{value}</dd>
    </div>
  );
}

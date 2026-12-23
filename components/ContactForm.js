"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { round } from "@/lib/site";
import { postJson } from "@/lib/forms";
import { Field, FormError, SentCard, fieldProps, checkContact } from "@/components/FormBits";

// What a message can be about. The label is what the farm reads in the email,
// and "Wholesale" in a label is what files it as a wholesale lead on the
// server. Buttons elsewhere on the site link here with ?topic= so the right
// one is already chosen: "Ask about eggs" on the products page, and "Ask
// about the next round" everywhere while a round is closed.
const topics = [
  { id: "chicken", label: "Reserving chicken" },
  { id: "next-round", label: "The next round" },
  { id: "eggs", label: "Eggs" },
  { id: "wholesale", label: "Wholesale or bulk" },
  { id: "other", label: "Something else" },
];

const blank = () => ({
  name: "",
  email: "",
  phone: "",
  topic: round.open ? "chicken" : "next-round",
  birds: "",
  message: "",
  consent: false,
});

// This form used to be a second way to reserve. The page was titled "Reserve
// / Contact", the button said "Send & Reserve" and the thank-you promised to
// "secure your reservation", whatever had been asked: an egg question got the
// same promise. Reserving has its own page with a checkout. This one sends a
// message, and now says so on the button and after it is sent.
export default function ContactForm() {
  const [form, setForm] = useState(blank);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  // Set the instant a send starts. The switched-off button only arrives with
  // the next redraw, and two submits inside that gap both went out.
  const busy = useRef(false);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("topic");
    if (topics.some((x) => x.id === t)) setForm((f) => ({ ...f, topic: t }));
  }, []);

  const update = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((x) => (x[key] ? { ...x, [key]: undefined } : x));
  };

  async function onSubmit(e) {
    e.preventDefault();
    if (busy.current) return;
    const found = checkContact(form);
    setErrors(found);
    const first = ["name", "phone", "email", "message"].find((k) => found[k]);
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }
    busy.current = true;
    setStatus("sending");
    setError("");
    const { topic, ...rest } = form;
    const sent = await postJson("/api/contact", {
      ...rest,
      interest: topics.find((t) => t.id === topic)?.label,
    });
    busy.current = false;
    if (!sent.ok) {
      setStatus("error");
      setError(sent.error);
      return;
    }
    setStatus("success");
    setForm(blank());
  }

  if (status === "success") {
    return (
      <SentCard title="Thank you!" again="Send another message" onAgain={() => setStatus("idle")}>
        We have your message and will get back to you by phone or email.
      </SentCard>
    );
  }

  const asksBirds = form.topic === "chicken" || form.topic === "next-round";

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-5 p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label="Name" required error={errors.name}>
          <input type="text" required autoComplete="name" value={form.name} onChange={update("name")} placeholder="Jane Doe" {...fieldProps("contact-name", errors.name)} />
        </Field>
        <Field id="contact-phone" label="Phone" required error={errors.phone}>
          <input type="tel" required autoComplete="tel" value={form.phone} onChange={update("phone")} placeholder="(269) 555-0123" {...fieldProps("contact-phone", errors.phone)} />
        </Field>
      </div>

      <Field id="contact-email" label="Email" required error={errors.email}>
        <input type="email" required autoComplete="email" value={form.email} onChange={update("email")} placeholder="you@example.com" {...fieldProps("contact-email", errors.email)} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-topic" label="What is this about?">
          <select value={form.topic} onChange={update("topic")} {...fieldProps("contact-topic")}>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
        </Field>
        {/* Only asked when the message is about chicken. It sat beside every
            topic, so somebody writing about eggs was asked how many birds. */}
        {asksBirds && (
          <Field id="contact-birds" label="How many birds? (optional)">
            <input type="number" inputMode="numeric" min="1" max="500" value={form.birds} onChange={update("birds")} placeholder="e.g. 4" {...fieldProps("contact-birds")} />
          </Field>
        )}
      </div>

      {form.topic === "wholesale" && (
        <p className="rounded-xl bg-wheat/25 px-4 py-3 text-sm text-ink-soft">
          Buying for a restaurant, store or co-op? The{" "}
          <Link href="/wholesale" className="tap font-semibold text-terracotta underline">wholesale page</Link>{" "}
          has a form that asks the right questions. This one works too.
        </p>
      )}

      <Field id="contact-message" label="Your message" required error={errors.message}>
        <textarea required rows={4} value={form.message} onChange={update("message")} placeholder="Tell us what you are looking for." {...fieldProps("contact-message", errors.message)} />
      </Field>

      <label className="flex items-start gap-3 text-sm text-ink-soft">
        <input type="checkbox" checked={form.consent} onChange={update("consent")} className="mt-0.5 h-5 w-5 flex-shrink-0 rounded accent-terracotta" />
        <span>I&apos;d like to receive occasional updates from Chism Chicken Ranch.</span>
      </label>

      {status === "error" && <FormError>{error}</FormError>}

      <button type="submit" disabled={status === "sending"} aria-busy={status === "sending"} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

"use client";

import { useRef, useState } from "react";
import { postJson } from "@/lib/forms";
import { Field, FormError, SentCard, fieldProps, checkContact } from "@/components/FormBits";

// "Not sure yet" is the starting answer on purpose. The list used to be This
// spring, This summer, This year, and it started on This spring, so every
// inquiry sent without touching the box told the farm the buyer wanted birds
// this spring, in whatever month it was sent. The answers no longer name a
// season, so they stay true all year.
const timelines = ["Not sure yet", "As soon as possible", "In the next few months", "Next season"];

const initial = {
  business: "",
  name: "",
  email: "",
  phone: "",
  operationType: "Restaurant",
  volume: "",
  timeline: timelines[0],
  message: "",
  consent: false,
};

export default function WholesaleForm() {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  // Set the instant a send starts. The switched-off button only arrives with
  // the next redraw, and two submits inside that gap both went out.
  const busy = useRef(false);

  const update = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((x) => (x[key] ? { ...x, [key]: undefined } : x));
  };

  async function onSubmit(e) {
    e.preventDefault();
    if (busy.current) return;
    const found = checkContact(form);
    if (!form.business.trim()) found.business = "Add the name of your business or operation.";
    setErrors(found);
    const first = ["business", "name", "phone", "email", "message"].find((k) => found[k]);
    if (first) {
      document.getElementById(`ws-${first}`)?.focus();
      return;
    }
    busy.current = true;
    setStatus("sending");
    setError("");
    const sent = await postJson("/api/contact", { ...form, interest: "Wholesale / partner" });
    busy.current = false;
    if (!sent.ok) {
      setStatus("error");
      setError(sent.error);
      return;
    }
    setStatus("success");
    setForm(initial);
  }

  if (status === "success") {
    return (
      <SentCard title="Thanks, let's talk." again="Send another inquiry" onAgain={() => setStatus("idle")}>
        We have your wholesale inquiry and will get back to you by phone or
        email to talk volume, pricing and timing.
      </SentCard>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-5 p-6 sm:p-8">
      <Field id="ws-business" label="Business or operation name" required error={errors.business}>
        <input type="text" required autoComplete="organization" value={form.business} onChange={update("business")} placeholder="e.g. Blight Farms" {...fieldProps("ws-business", errors.business)} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="ws-name" label="Your name" required error={errors.name}>
          <input type="text" required autoComplete="name" value={form.name} onChange={update("name")} placeholder="Jane Doe" {...fieldProps("ws-name", errors.name)} />
        </Field>
        <Field id="ws-phone" label="Phone" required error={errors.phone}>
          <input type="tel" required autoComplete="tel" value={form.phone} onChange={update("phone")} placeholder="(269) 555-0123" {...fieldProps("ws-phone", errors.phone)} />
        </Field>
      </div>

      <Field id="ws-email" label="Email" required error={errors.email}>
        <input type="email" required autoComplete="email" value={form.email} onChange={update("email")} placeholder="you@business.com" {...fieldProps("ws-email", errors.email)} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="ws-type" label="Type of operation">
          <select value={form.operationType} onChange={update("operationType")} {...fieldProps("ws-type")}>
            <option>Restaurant</option>
            <option>Farm store / stand</option>
            <option>Grocery / market</option>
            <option>Distributor / wholesaler</option>
            <option>Butcher shop</option>
            <option>Co-op / buying club</option>
            <option>Other</option>
          </select>
        </Field>
        <Field id="ws-timeline" label="When do you need birds?">
          <select value={form.timeline} onChange={update("timeline")} {...fieldProps("ws-timeline")}>
            {timelines.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="ws-volume" label="Estimated volume (optional)">
        <input type="text" value={form.volume} onChange={update("volume")} placeholder="e.g. 50 birds a month, or 200 for the season" {...fieldProps("ws-volume")} />
      </Field>

      <Field id="ws-message" label="Tell us about your needs" required error={errors.message}>
        <textarea required rows={4} value={form.message} onChange={update("message")} placeholder="Sizes, packaging, pickup or delivery, and anything else we should know." {...fieldProps("ws-message", errors.message)} />
      </Field>

      <label className="flex items-start gap-3 text-sm text-ink-soft">
        <input type="checkbox" checked={form.consent} onChange={update("consent")} className="mt-0.5 h-5 w-5 flex-shrink-0 rounded accent-terracotta" />
        <span>I&apos;d like to receive occasional updates from Chism Chicken Ranch.</span>
      </label>

      {status === "error" && <FormError>{error}</FormError>}

      <button type="submit" disabled={status === "sending"} aria-busy={status === "sending"} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
        {status === "sending" ? "Sending…" : "Send wholesale inquiry"}
      </button>
    </form>
  );
}

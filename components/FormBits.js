// The parts the contact form and the wholesale form share. They were two
// copies of the same markup that had already drifted: different consent
// wording, different button styles on the thank-you card, and neither one
// told a screen reader when something went wrong.
import { phoneLooksRight, emailLooksRight } from "@/lib/forms";

export const inputClass =
  "w-full rounded-xl border bg-cream px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-ink-soft/50 focus:border-terracotta focus:ring-2 focus:ring-terracotta/20";

// Spread onto an input, select or textarea. Ties the field to its message so
// the message is read out with the field, and marks the field as the one that
// needs attention.
export const fieldProps = (id, error) => ({
  id,
  "aria-invalid": error ? "true" : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
  className: `${inputClass} ${error ? "border-terracotta" : "border-ink/15"}`,
});

export function Field({ id, label, required, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
        {required && <span className="text-terracotta" aria-hidden="true"> *</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-terracotta-dark">
          {error}
        </p>
      )}
    </div>
  );
}

// A failure that is not about one field: the message did not send.
export function FormError({ children }) {
  return (
    <p role="alert" className="rounded-xl border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark">
      {children}
    </p>
  );
}

// What replaces the form once the message has gone. role="status" so it is
// announced: the form used to vanish and a screen reader was left on nothing.
export function SentCard({ title, children, again, onAgain }) {
  return (
    <div role="status" className="card p-8 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-barn text-cream">
        <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" aria-hidden="true">
          <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2 className="mt-4 display text-3xl text-ink">{title}</h2>
      <p className="mt-2 text-ink-soft">{children}</p>
      <button type="button" onClick={onAgain} className="btn-secondary mt-6">
        {again}
      </button>
    </div>
  );
}

// Name, phone and email are asked the same way on both forms, so they are
// checked the same way. Returns only the fields that have a problem.

export function checkContact({ name, phone, email, message }) {
  const f = {};
  if (!name.trim()) f.name = "Add your name.";
  if (!phone.trim()) f.phone = "Add a phone number so we can call you back.";
  else if (!phoneLooksRight(phone)) f.phone = "That number looks short. Use all ten digits, like 269 555 0123.";
  if (!email.trim()) f.email = "Add your email address.";
  else if (!emailLooksRight(email)) f.email = "That email address does not look right.";
  if (!message.trim()) f.message = "Tell us what you need, even one line.";
  return f;
}

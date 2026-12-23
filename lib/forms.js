import { site } from "@/lib/site";

// One way to send a form, shared by the contact form, the wholesale form and
// the reservation checkout.
//
// Each of the three had its own copy of fetch-then-json-then-throw, and each
// showed the visitor `err.message` when it failed. That is fine when the
// message is one this site wrote. It is not fine for the two failures a phone
// actually produces: no signal gives "Failed to fetch", and a gateway error
// page gives "Unexpected token '<'". Both reached the screen word for word.
//
// postJson never throws. It answers { ok, data } or { ok: false, error }, and
// the error is always a sentence written for the customer: the server's own
// when the server sent one, and otherwise a plain line that says what to do
// next and keeps what they typed.
export const OFFLINE_MESSAGE =
  "We could not reach the farm's server. Check your connection and try again. Nothing you typed has been lost.";

export const FAILED_MESSAGE = `Something went wrong on our side, and nothing you typed has been lost. Try again in a minute, or email us at ${site.email}.`;

export async function postJson(url, body) {
  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, error: OFFLINE_MESSAGE };
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    // Not JSON: an error page from the host, not an answer from this site.
  }
  if (!res.ok) return { ok: false, error: data?.error || FAILED_MESSAGE, data };
  if (!data) return { ok: false, error: FAILED_MESSAGE };
  return { ok: true, data };
}

// A phone number the farm can actually dial. The reservation exists so Derek
// can call about a pickup date that is not fixed yet, and "Phone" used to
// accept a single letter. Ten digits is a US number without the country code;
// eleven with it. Punctuation and spaces are the customer's business.
export const phoneDigits = (v) => String(v ?? "").replace(/\D/g, "");
export const phoneLooksRight = (v) => {
  const d = phoneDigits(v);
  return d.length === 10 || (d.length === 11 && d[0] === "1");
};

export const emailLooksRight = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v ?? "").trim());

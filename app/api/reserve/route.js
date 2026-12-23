import { NextResponse } from "next/server";
import { site, reserveOptions, round, pickup, estimate, closedMessage } from "@/lib/site";
import { phoneLooksRight } from "@/lib/forms";

/**
 * Records a reservation with the farm BEFORE the customer is handed to Square.
 *
 * There was no order record anywhere. The only trace a reservation left was a
 * Square payment, and on the static-link path that payment arrived with no bird
 * size, no quantity that matched what the customer chose on this site, and no
 * phone number. Derek could see that money came in and not what it was for.
 *
 * That is not survivable for this particular product. The birds are picked up
 * eight weeks later, on a date that is not fixed yet, which means the farm has
 * to be able to telephone every person who pre-ordered. A checkout that takes a
 * deposit without capturing a way to reach the customer has sold something it
 * cannot deliver.
 *
 * So: this runs first, and the handoff to payment happens after. If mail is not
 * configured the submission is logged in full and the customer still proceeds.
 * A reservation must never be lost because of an unset environment variable, and
 * the visitor must never be shown an error for an operator's problem. The
 * failure belongs in the log where Kevin can see it.
 *
 * Set in the Vercel dashboard:
 *   RESEND_API_KEY, CONTACT_TO, CONTACT_FROM
 */

const clean = (v, max = 200) => String(v ?? "").trim().slice(0, max);

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // The page hides the checkout when the round is closed, but a tab left open
  // from last week still has the form in it. Refuse here too, so nobody pays a
  // deposit toward a batch that has already been processed.
  if (!round.open) {
    return NextResponse.json({ error: closedMessage }, { status: 409 });
  }

  const name = clean(body?.name, 120);
  const phone = clean(body?.phone, 40);
  const email = clean(body?.email, 160);
  const notes = clean(body?.notes, 1000);
  const quantity = Math.round(Number(body?.quantity));
  const option = reserveOptions.find(
    (o) => o.id === body?.optionId || o.name === body?.optionName
  );

  if (!name || !phone) {
    return NextResponse.json(
      { error: "Please add your name and a phone number so we can reach you about pickup." },
      { status: 400 }
    );
  }
  // Same check the form makes, repeated here because the form is not the only
  // thing that can post to this address. The farm rings every customer about
  // pickup, so a reservation with no dialable number is one it cannot deliver.
  if (!phoneLooksRight(phone)) {
    return NextResponse.json(
      { error: "That phone number looks short. Use all ten digits, like 269 555 0123." },
      { status: 400 }
    );
  }
  if (!option || !Number.isFinite(quantity) || quantity < 1 || quantity > 50) {
    return NextResponse.json({ error: "Choose a bird size and quantity." }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "That email address does not look right." }, { status: 400 });
  }

  const est = estimate(option, quantity);
  const usd = (n) => `$${n.toFixed(2)}`;

  const summary = [
    `RESERVATION, round ${round.number}`,
    ``,
    `${quantity} × ${option.name} (${option.weight} dressed)`,
    `Deposit due: ${usd(est.depositDue)}`,
    `Est. weight: ${est.weight.min} to ${est.weight.max} lb`,
    `Est. total:  ${usd(est.total.min)} to ${usd(est.total.max)} at ${usd(site.pricing.perPound)}/lb`,
    `Balance at pickup: ${usd(est.balance.min)} to ${usd(est.balance.max)}, by actual weight`,
    ``,
    `Name:  ${name}`,
    `Phone: ${phone}`,
    email ? `Email: ${email}` : `Email: not given`,
    notes ? `\nNotes: ${notes}` : null,
    ``,
    round.pickupWindow
      ? `Pickup window quoted to them: ${round.pickupWindow}` +
        (round.pickupConfirmed ? "" : " (told them it is not confirmed yet)")
      : "Pickup: no date quoted. The site told them it is not set yet and that you will call.",
    ``,
    `Sent when they clicked through to pay. Check Square for the payment itself.`,
  ]
    .filter((l) => l !== null)
    .join("\n");

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  const from = process.env.CONTACT_FROM || "Chism Chicken Ranch <onboarding@resend.dev>";

  // Whether the farm was actually sent this order. The answer used to be a
  // bare { ok: true } either way, so with no mail service set up the checkout
  // told a customer about to pay "we already have your order" when the order
  // had gone no further than a server log nobody reads. Payment is not held
  // up by it, but the checkout no longer says something that is not so.
  let delivered = false;

  if (apiKey && to) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: [to],
          ...(email ? { reply_to: email } : {}),
          subject: `🐓 Reservation, ${quantity} × ${option.name}, ${name}`,
          text: summary,
        }),
      });
      delivered = res.ok;
      if (!res.ok) {
        // Logged, not surfaced. The customer carries on to payment.
        console.error("[reserve] Resend rejected the send:", await res.text());
        console.log("[reserve] UNSENT RESERVATION\n" + summary);
      }
    } catch (err) {
      console.error("[reserve] send failed:", err);
      console.log("[reserve] UNSENT RESERVATION\n" + summary);
    }
  } else {
    console.log("[reserve] (no email provider configured)\n" + summary);
  }

  return NextResponse.json({ ok: true, delivered });
}

import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getAuthenticatedUser, requirePaymentConfig, siteUrl, supabaseAdmin } from "@/lib/server/supabase-admin";

export const runtime = "nodejs";

type Booking = {
  id: string;
  booking_code: string;
  customer_id: string;
  status: string;
  amount_npr: number;
};
type KhaltiInitiate = { pidx: string; payment_url: string };

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

    const body = await request.json().catch(() => ({}));
    const bookingId = typeof body.bookingId === "string" ? body.bookingId : "";
    if (!/^[0-9a-f-]{36}$/i.test(bookingId)) {
      return NextResponse.json({ error: "A valid bookingId is required." }, { status: 400 });
    }

    const { serviceKey } = requirePaymentConfig();
    const bookings = await supabaseAdmin<Booking[]>(
      `bookings?select=id,booking_code,customer_id,status,amount_npr&id=eq.${bookingId}&customer_id=eq.${user.id}&limit=1`,
    );
    const booking = bookings[0];
    if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    if (booking.status !== "pending") {
      return NextResponse.json({ error: "Only pending bookings can be paid." }, { status: 409 });
    }
    if (!Number.isSafeInteger(Number(booking.amount_npr)) || Number(booking.amount_npr) < 10) {
      return NextResponse.json({ error: "Booking amount must be at least NPR 10." }, { status: 400 });
    }

    const secret = process.env.KHALTI_SECRET_KEY;
    if (!secret) return NextResponse.json({ error: "Khalti merchant key is not configured." }, { status: 503 });

    const paymentId = randomUUID();
    const idempotencyKey = randomUUID();
    await supabaseAdmin("payments", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        id: paymentId,
        booking_id: booking.id,
        customer_id: user.id,
        provider: "khalti",
        amount_npr: Number(booking.amount_npr),
        currency: "NPR",
        status: "initiated",
        idempotency_key: idempotencyKey,
      }),
    });

    const origin = siteUrl();
    const sandbox = process.env.KHALTI_ENV !== "production";
    const apiBase = sandbox ? "https://dev.khalti.com/api/v2" : "https://khalti.com/api/v2";
    const response = await fetch(`${apiBase}/epayment/initiate/`, {
      method: "POST",
      headers: { Authorization: `Key ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        return_url: `${origin}/api/payments/khalti/callback`,
        website_url: origin,
        amount: Number(booking.amount_npr) * 100,
        purchase_order_id: paymentId,
        purchase_order_name: `NEPAL ASTRO booking ${booking.booking_code}`,
      }),
      cache: "no-store",
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || typeof result.pidx !== "string" || typeof result.payment_url !== "string") {
      await supabaseAdmin(`payments?id=eq.${paymentId}`, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ status: "failed", provider_payload: { error: result } }),
      });
      return NextResponse.json({ error: "Khalti could not initiate this payment." }, { status: 502 });
    }

    await supabaseAdmin(`payments?id=eq.${paymentId}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        status: "pending",
        provider_reference: result.pidx,
        provider_payload: { expires_at: result.expires_at ?? null },
      }),
    });

    return NextResponse.json({ paymentUrl: result.payment_url, paymentId });
  } catch (error) {
    console.error("Khalti initiation error:", error);
    return NextResponse.json({ error: "Unable to start payment. Check server configuration." }, { status: 500 });
  }
}

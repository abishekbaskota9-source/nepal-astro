import { NextResponse } from "next/server";
import { requirePaymentConfig, siteUrl, supabaseAdmin } from "@/lib/server/supabase-admin";

export const runtime = "nodejs";

type Payment = {
  id: string;
  booking_id: string;
  amount_npr: number;
  provider_reference: string | null;
  status: string;
};
type Lookup = {
  pidx: string;
  total_amount: number;
  status: string;
  transaction_id: string | null;
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const pidx = url.searchParams.get("pidx") ?? "";
  const orderId = url.searchParams.get("purchase_order_id") ?? "";
  const resultUrl = (status: string) => NextResponse.redirect(new URL(`/payment/result?status=${status}`, siteUrl()));

  try {
    if (!pidx || !/^[0-9a-f-]{36}$/i.test(orderId)) return resultUrl("verification-pending");
    const { serviceKey } = requirePaymentConfig();
    const rows = await supabaseAdmin<Payment[]>(
      `payments?select=id,booking_id,amount_npr,provider_reference,status&id=eq.${orderId}&provider=eq.khalti&limit=1`,
    );
    const payment = rows[0];
    if (!payment || payment.provider_reference !== pidx) return resultUrl("verification-pending");
    if (payment.status === "succeeded") return resultUrl("success");

    const secret = process.env.KHALTI_SECRET_KEY;
    if (!secret) return resultUrl("verification-pending");
    const sandbox = process.env.KHALTI_ENV !== "production";
    const apiBase = sandbox ? "https://dev.khalti.com/api/v2" : "https://khalti.com/api/v2";
    const response = await fetch(`${apiBase}/epayment/lookup/`, {
      method: "POST",
      headers: { Authorization: `Key ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({ pidx }),
      cache: "no-store",
    });
    if (!response.ok) return resultUrl("verification-pending");
    const lookup = (await response.json()) as Lookup;
    if (
      lookup.status !== "Completed" ||
      lookup.pidx !== pidx ||
      lookup.total_amount !== Number(payment.amount_npr) * 100 ||
      !lookup.transaction_id
    ) {
      if (["Expired", "User canceled", "Refunded"].includes(lookup.status)) {
        await supabaseAdmin(`payments?id=eq.${payment.id}&status=neq.succeeded`, {
          method: "PATCH",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify({ status: lookup.status === "Refunded" ? "refunded" : "failed", provider_transaction_id: lookup.transaction_id }),
        });
      }
      return resultUrl("verification-pending");
    }

    await supabaseAdmin("rpc/finalize_khalti_payment", {
      method: "POST",
      body: JSON.stringify({
        p_payment_id: payment.id,
        p_pidx: pidx,
        p_transaction_id: lookup.transaction_id,
        p_amount_paisa: lookup.total_amount,
      }),
    });
    return resultUrl("success");
  } catch (error) {
    console.error("Khalti callback verification error:", error);
    return resultUrl("verification-pending");
  }
}

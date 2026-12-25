import Link from "next/link";

type Props = { searchParams: Promise<{ status?: string }> };

export default async function PaymentResult({ searchParams }: Props) {
  const { status } = await searchParams;
  const success = status === "success";
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#050d1c", color: "#f8f5ed", textAlign: "center" }}>
      <section style={{ maxWidth: 520, border: "1px solid #d9b66f55", padding: 36, background: "#0a1930" }}>
        <p style={{ color: "#d9b66f", letterSpacing: ".2em", fontSize: 11 }}>NEPAL ASTRO · PAYMENT</p>
        <h1 style={{ fontFamily: "Georgia,serif", fontWeight: 500 }}>{success ? "Payment verified" : "Payment verification pending"}</h1>
        <p style={{ color: "#aab6c8", lineHeight: 1.8 }}>
          {success
            ? "Khalti confirmed this transaction. Your booking can now be processed."
            : "We could not confirm this payment yet. Do not pay again immediately; please contact support with your booking reference."}
        </p>
        <Link href="/" style={{ color: "#f3dfaa" }}>Return to NEPAL ASTRO</Link>
      </section>
    </main>
  );
}

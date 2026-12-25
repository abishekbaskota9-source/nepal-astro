import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "NEPAL ASTRO | Your Birth Chart. Your Cosmic Journey.", description: "Explore Vedic astrology, birth charts, horoscopes and consultation services with Nepal Astro.", openGraph: { title: "NEPAL ASTRO", description: "Your Birth Chart. Your Cosmic Journey.", type: "website" } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }

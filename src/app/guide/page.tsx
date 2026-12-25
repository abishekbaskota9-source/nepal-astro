"use client";

import { useState } from "react";

type Language = "en" | "ne";

const lessons = [
  {
    id: "account",
    number: "01",
    icon: "♙",
    title: { en: "Create your account", ne: "आफ्नो खाता बनाउनुहोस्" },
    description: {
      en: "Open NEPAL ASTRO, choose Sign up, enter your name and email, create a password, and verify your email if requested.",
      ne: "NEPAL ASTRO खोल्नुहोस्, Sign up छान्नुहोस्, नाम र इमेल राख्नुहोस्, पासवर्ड बनाउनुहोस् र मागिएमा इमेल verify गर्नुहोस्।",
    },
    steps: {
      en: ["Open the app website.", "Tap Sign up or Register.", "Enter your details and create a secure password.", "Verify your email, then sign in."],
      ne: ["App को website खोल्नुहोस्।", "Sign up वा Register थिच्नुहोस्।", "आफ्नो विवरण र सुरक्षित पासवर्ड राख्नुहोस्।", "इमेल verify गरेर Login गर्नुहोस्।"],
    },
  },
  {
    id: "birth",
    number: "02",
    icon: "✧",
    title: { en: "Add birth details", ne: "जन्म विवरण राख्नुहोस्" },
    description: {
      en: "Enter the correct date, local birth time and birthplace. Check AM/PM and timezone carefully before saving.",
      ne: "सही जन्ममिति, स्थानीय जन्मसमय र जन्मस्थान राख्नुहोस्। Save गर्नुअघि AM/PM र timezone जाँच गर्नुहोस्।",
    },
    steps: {
      en: ["Open Kundali or Birth Profile.", "Choose your date of birth.", "Enter the recorded local birth time.", "Select the birth city and save."],
      ne: ["Kundali वा Birth Profile खोल्नुहोस्।", "जन्ममिति छान्नुहोस्।", "रेकर्डमा भएको स्थानीय जन्मसमय राख्नुहोस्।", "जन्मस्थानको शहर छानेर Save गर्नुहोस्।"],
    },
  },
  {
    id: "kundali",
    number: "03",
    icon: "☸",
    title: { en: "Understand your Kundali", ne: "आफ्नो कुण्डली बुझ्नुहोस्" },
    description: {
      en: "Learn where chart details such as Lagna, Rashi and Nakshatra appear. Treat interpretations as traditional guidance, not guaranteed predictions.",
      ne: "कुण्डलीमा लग्न, राशि र नक्षत्र कहाँ देखिन्छन् भनेर बुझ्नुहोस्। व्याख्यालाई परम्परागत जानकारीका रूपमा लिनुहोस्, निश्चित भविष्यवाणीका रूपमा होइन।",
    },
    steps: {
      en: ["Open your saved birth profile.", "Choose View Kundali / Birth Chart if available.", "Review the chart labels and planetary details.", "If birth time is uncertain, note that results may change."],
      ne: ["Save गरेको Birth Profile खोल्नुहोस्।", "उपलब्ध भए View Kundali / Birth Chart छान्नुहोस्।", "Chart का संकेत र ग्रह विवरण हेर्नुहोस्।", "जन्मसमय निश्चित छैन भने नतिजा फरक हुन सक्छ भन्ने ध्यान दिनुहोस्।"],
    },
  },
  {
    id: "horoscope",
    number: "04",
    icon: "☾",
    title: { en: "Explore Horoscope & Panchang", ne: "राशिफल र पञ्चाङ्ग हेर्नुहोस्" },
    description: {
      en: "Choose a horoscope period or browse Panchang fields such as Tithi and Nakshatra when those sections are available.",
      ne: "राशिफलको अवधि छान्नुहोस् वा उपलब्ध भए तिथि र नक्षत्रजस्ता पञ्चाङ्ग विवरण हेर्नुहोस्।",
    },
    steps: {
      en: ["Open Horoscope or Panchang.", "Select the date or period.", "Read the displayed information and its date.", "Check the timezone used for daily timings."],
      ne: ["Horoscope वा Panchang खोल्नुहोस्।", "मिति वा अवधि छान्नुहोस्।", "देखाइएको विवरण र मिति पढ्नुहोस्।", "दैनिक समयका लागि प्रयोग भएको timezone जाँच्नुहोस्।"],
    },
  },
  {
    id: "booking",
    number: "05",
    icon: "☏",
    title: { en: "Book a consultation", ne: "परामर्श बुक गर्नुहोस्" },
    description: {
      en: "Review the astrologer or service details, available appointment slots and the final booking summary before confirming.",
      ne: "पुष्टि गर्नुअघि ज्योतिषी वा सेवाको विवरण, उपलब्ध समय र booking summary जाँच्नुहोस्।",
    },
    steps: {
      en: ["Open Services or Consultation.", "Choose a service and an available slot.", "Review the booking details and amount.", "Confirm only when the details are correct."],
      ne: ["Services वा Consultation खोल्नुहोस्।", "सेवा र उपलब्ध समय छान्नुहोस्।", "Booking विवरण र रकम जाँच्नुहोस्।", "सबै विवरण ठीक भएपछि मात्र पुष्टि गर्नुहोस्।"],
    },
  },
  {
    id: "payment",
    number: "06",
    icon: "₨",
    title: { en: "Payment & booking status", ne: "भुक्तानी र बुकिङ स्थिति" },
    description: {
      en: "Use only payment options actually shown in the app. Return to the app and check the server-confirmed payment and booking status.",
      ne: "App मा वास्तवमै देखिएका भुक्तानी विकल्प मात्र प्रयोग गर्नुहोस्। App मा फर्केर server बाट पुष्टि भएको payment र booking status जाँच्नुहोस्।",
    },
    steps: {
      en: ["Review the amount and booking reference.", "Choose an available payment method.", "Complete payment on the provider's secure page.", "Return to NEPAL ASTRO and check the final status; keep the receipt."],
      ne: ["रकम र booking reference जाँच्नुहोस्।", "उपलब्ध payment method छान्नुहोस्।", "Payment provider को सुरक्षित पेजमा भुक्तानी पूरा गर्नुहोस्।", "NEPAL ASTRO मा फर्केर अन्तिम status जाँच्नुहोस् र receipt सुरक्षित राख्नुहोस्।"],
    },
  },
];

export default function GuidePage() {
  const [language, setLanguage] = useState<Language>("en");
  const [expanded, setExpanded] = useState("account");
  const ne = language === "ne";

  return (
    <main style={{ minHeight: "100vh", color: "#f7f2e8", background: "radial-gradient(ellipse at 80% 0%, #29345d 0%, #10172c 42%, #090e1b 100%)", padding: "28px 18px 64px", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 48 }}>
          <a href="/" style={{ color: "#e9c77c", textDecoration: "none", letterSpacing: 2, fontWeight: 700 }}>✧ NEPAL ASTRO</a>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button onClick={() => setLanguage(ne ? "en" : "ne")} style={{ color: "#f7f2e8", background: "#ffffff12", border: "1px solid #ffffff35", borderRadius: 24, padding: "9px 16px", cursor: "pointer" }}>{ne ? "English" : "नेपाली"}</button>
            <a href="/" style={{ color: "#e9c77c", textDecoration: "none" }}>{ne ? "← गृहपृष्ठ" : "← Home"}</a>
          </div>
        </header>

        <section style={{ textAlign: "center", margin: "0 auto 38px", maxWidth: 720 }}>
          <p style={{ color: "#e9c77c", letterSpacing: 3, fontSize: 12 }}>{ne ? "NEPAL ASTRO • प्रयोगकर्ता सहयोग" : "NEPAL ASTRO • USER HELP CENTER"}</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: "clamp(36px, 7vw, 62px)", fontWeight: 400, lineHeight: 1.08, margin: "16px 0" }}>{ne ? "NEPAL ASTRO कसरी चलाउने?" : "How to use NEPAL ASTRO"}</h1>
          <p style={{ color: "#c5c9d6", lineHeight: 1.7, fontSize: 16 }}>{ne ? "सुरुदेखि बिस्तारै सिक्नुहोस्। कुनै चरणमा अड्किनुभयो भने सम्बन्धित पाठ खोल्नुहोस्।" : "Learn the app step by step. Open any lesson to see its instructions."}</p>
        </section>

        <section style={{ background: "linear-gradient(135deg, #ffffff12, #ffffff05)", border: "1px solid #d8c18a55", borderRadius: 22, padding: 24, marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 54, height: 54, flex: "0 0 54px", borderRadius: 18, display: "grid", placeItems: "center", background: "#d7b66b20", color: "#e9c77c", fontSize: 25 }}>▶</div>
            <div>
              <strong style={{ color: "#f2d99d", fontSize: 17 }}>{ne ? "भिडियो ट्युटोरियल" : "Video tutorials"}</strong>
              <p style={{ color: "#c5c9d6", margin: "6px 0 0", lineHeight: 1.5, fontSize: 14 }}>{ne ? "वास्तविक app screen-recording भिडियोहरू प्रकाशित भएपछि यहाँ चल्नेछन्। अहिलेका लागि प्रत्येक पाठमा लिखित निर्देशन उपलब्ध छ।" : "Real in-app screen-recording videos will appear here once produced. For now, use the written walkthroughs in each lesson."}</p>
            </div>
          </div>
          <div style={{ marginTop: 18, borderRadius: 14, border: "1px dashed #d8c18a66", minHeight: 145, display: "grid", placeItems: "center", textAlign: "center", padding: 20, color: "#bfc4d2" }}>
            <div><div style={{ fontSize: 32, color: "#e9c77c", marginBottom: 8 }}>◉</div><strong style={{ color: "#f7f2e8" }}>{ne ? "भिडियो चाँडै उपलब्ध हुनेछ" : "Video coming soon"}</strong><p style={{ fontSize: 13, margin: "8px 0 0" }}>{ne ? "यो खाली demo player होइन—भिडियो तयार भएपछि मात्र यहाँ जोडिनेछ।" : "No demo footage is shown as a real tutorial."}</p></div>
          </div>
        </section>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "30px 2px 14px", gap: 12 }}>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 25, fontWeight: 400 }}>{ne ? "चरणबद्ध गाइड" : "Step-by-step guides"}</h2>
          <span style={{ color: "#bfc4d2", fontSize: 12 }}>{lessons.length} {ne ? "पाठ" : "LESSONS"}</span>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {lessons.map((lesson) => {
            const open = expanded === lesson.id;
            return <article key={lesson.id} style={{ border: open ? "1px solid #d8b96d88" : "1px solid #ffffff20", background: open ? "#ffffff10" : "#ffffff08", borderRadius: 18, overflow: "hidden" }}>
              <button onClick={() => setExpanded(open ? "" : lesson.id)} aria-expanded={open} style={{ width: "100%", display: "flex", alignItems: "center", gap: 15, textAlign: "left", padding: "18px 20px", color: "#f7f2e8", background: "transparent", border: 0, cursor: "pointer" }}>
                <span style={{ color: "#e9c77c", fontSize: 13, letterSpacing: 1 }}>{lesson.number}</span>
                <span style={{ color: "#e9c77c", fontSize: 23, width: 30 }}>{lesson.icon}</span>
                <span style={{ flex: 1 }}><strong style={{ display: "block", fontSize: 16 }}>{lesson.title[language]}</strong><small style={{ display: "block", color: "#bfc4d2", marginTop: 5, lineHeight: 1.45 }}>{lesson.description[language]}</small></span>
                <span style={{ color: "#e9c77c", fontSize: 20 }}>{open ? "−" : "+"}</span>
              </button>
              {open && <div style={{ padding: "0 22px 22px 82px" }}>
                <ol style={{ margin: 0, paddingLeft: 20, color: "#e3e5ec", lineHeight: 1.9 }}>
                  {lesson.steps[language].map((step) => <li key={step} style={{ paddingLeft: 5, marginBottom: 4 }}>{step}</li>)}
                </ol>
              </div>}
            </article>;
          })}
        </div>

        <aside style={{ marginTop: 28, borderLeft: "3px solid #d8b96d", padding: "12px 18px", color: "#c5c9d6", lineHeight: 1.65, background: "#ffffff08" }}>
          <strong style={{ color: "#f2d99d" }}>{ne ? "महत्त्वपूर्ण:" : "Important:"}</strong>{" "}
          {ne ? "केही सुविधा वा payment method अझै सक्रिय नभएको हुन सक्छ। App मा उपलब्ध भनेर देखिएका सुविधामात्र प्रयोग गर्नुहोस्। ज्योतिषीय सामग्री जानकारी तथा मनोरञ्जनका लागि हो; निश्चित नतिजाको ग्यारेन्टी होइन।" : "Some features or payment methods may not yet be active. Use only options currently available in the app. Astrology content is informational and does not guarantee outcomes."}
        </aside>
        <footer style={{ textAlign: "center", color: "#858da2", fontSize: 12, marginTop: 42 }}>NEPAL ASTRO • Your Birth Chart. Your Cosmic Journey.</footer>
      </div>
    </main>
  );
}

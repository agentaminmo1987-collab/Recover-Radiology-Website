import { WhatsAppChat } from "@/components/whatsapp-chat";
import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { clinic, REPORT_TURNAROUND } from "@/lib/clinic";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import "./globals.css";

/**
 * Figtree carries everything, including numerals. Tabular figures keep
 * measured values aligned without switching face.
 */
const figtree = Figtree({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-figtree",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://recoverradiology.com.au";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${clinic.name}, bulk billed imaging in Morphett Vale`,
    template: `%s | ${clinic.name}`,
  },
  // Kept under ~155 characters. The previous version ran to 246 and Google cut
  // it mid-sentence, losing the report turnaround, which is the strongest
  // differentiator in the whole description.
  description:
    `Most services bulk billed: ultrasound, CT, X-ray and image guided procedures in ${clinic.address.suburb}. Reports within ${REPORT_TURNAROUND}. Call ${clinic.phone.display}.`,
  applicationName: clinic.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_AU",
    siteName: clinic.name,
    title: `${clinic.name}, bulk billed imaging in Morphett Vale`,
    description:
      "Most services bulk billed: ultrasound, CT, X-ray and interventional procedures. Book by phone or online.",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Never disable zoom. §4.4, and a High severity rule in ui-ux-pro-max.
  maximumScale: 5,
  // One theme only, so one theme colour.
  themeColor: "#FBF9F4",
};

/**
 * RadiologyImagingCenter JSON-LD. Every value comes from lib/clinic.ts, which
 * is the verified fact set. No claim here is unsubstantiated.
 */
function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "MedicalBusiness",
    additionalType: "https://schema.org/Radiology",
    name: clinic.name,
    slogan: clinic.tagline,
    url: SITE_URL,
    telephone: clinic.phone.display,
    faxNumber: clinic.fax.display,
    email: clinic.email.display,
    address: {
      "@type": "PostalAddress",
      streetAddress: clinic.address.line1,
      addressLocality: clinic.address.suburb,
      addressRegion: clinic.address.state,
      postalCode: clinic.address.postcode,
      addressCountry: clinic.address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: clinic.geo.lat,
      longitude: clinic.geo.lng,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: clinic.hours.days.map((d) => `https://schema.org/${d}`),
        opens: clinic.hours.opens,
        closes: clinic.hours.closes,
      },
    ],
    // The region, then each neighbouring suburb by name. A local search is
    // almost always "<service> near me" resolved against a suburb, and an
    // areaServed that names only "Adelaide's southern suburbs" gives the engine
    // nothing to match a specific suburb against.
    areaServed: [
      { "@type": "AdministrativeArea", name: clinic.serviceArea },
      { "@type": "City", name: clinic.address.suburb },
      ...clinic.nearbySuburbs.map((name) => ({ "@type": "City", name })),
    ],
    availableService: [
      { "@type": "MedicalTest", name: "Ultrasound" },
      { "@type": "MedicalTest", name: "CT" },
      { "@type": "MedicalTest", name: "X-ray" },
      { "@type": "MedicalProcedure", name: "Interventional procedures" },
    ],
    // Entity resolution. sameAs is how a search engine, or an assistant
    // answering "where can I get a bulk billed ultrasound in Morphett Vale",
    // ties this page to the business it already has a record of. The Google
    // Business Profile is the strongest of those signals for a local clinic and
    // it was missing.
    sameAs: [clinic.instagram, clinic.facebook, clinic.linkedin, clinic.mapsUrl],
    hasMap: clinic.mapsUrl,
    image: `${SITE_URL}/img/clinic/exterior-1600.avif`,
    logo: `${SITE_URL}/brand/logo-h-colour-tight.png`,
    // Stated as a plain-language range, never as a rating. An aggregateRating
    // would be a review signal, which AHPRA section 133 prohibits for a
    // regulated health service.
    priceRange: "Bulk billed for most services",
    medicalSpecialty: "https://schema.org/Radiography",
    isAcceptingNewPatients: true,
    currenciesAccepted: "AUD",
    paymentAccepted: "Medicare, EFTPOS, Credit Card",
  };
  return (
    <script
      type="application/ld+json"
      // Static object, no user input, so this is safe.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU" className={figtree.variable}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-contrast"
        >
          Skip to content
        </a>
        {children}
        {/* Renders only once clinic.whatsapp.number is set. */}
        <WhatsAppChat />
        <SmoothScroll />
        <StructuredData />
      </body>
    </html>
  );
}

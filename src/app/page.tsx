import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BookingBar } from "@/components/booking-bar";
import { Hero } from "@/components/sections/hero";
import { HomeBooking } from "@/components/sections/home-booking";
import { TrustBand } from "@/components/sections/trust-band";
import { Services } from "@/components/sections/services";
import { Recovery } from "@/components/sections/recovery";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Billing } from "@/components/sections/billing";
import { LocationBook } from "@/components/sections/location-book";
import { GoogleReviews } from "@/components/sections/google-reviews";
import { ReceptionPhoto, ClinicPhoto, DoorLogoPhoto } from "@/components/sections/reception-photo";
import { PartnersStrip } from "@/components/sections/partners-strip";

/**
 * The landing page, §6 items 1 to 9 in order.
 *
 * Entirely server rendered. The 3D canvas mounts behind this in Phase D as a
 * single persistent fixed layer driven by one scroll progress value; it is
 * decorative, aria-hidden, and never the sole carrier of information. Remove it
 * and this page still reads correctly, which is the test.
 */
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pb-[88px] sm:pb-0">
        <Hero />
        {/* The booking journey, open, right after the hero (all screen sizes). */}
        <HomeBooking />
        <TrustBand />
        <ReceptionPhoto />
        <Services />
        {/* Owner's order, 30 Nov 2026 (latest): about us, how it works, cost,
            then the Google reviews just before booking. */}
        <Recovery />
        <HowItWorks />
        <Billing />
        <GoogleReviews />
        {/* The clinic frontage, full width, before the contact card (owner, 30 Nov 2026). */}
        <ClinicPhoto />
        <LocationBook />
        {/* Partners under the contact card too (owner, 30 Nov 2026). */}
        <PartnersStrip />
        <DoorLogoPhoto />
      </main>
      <SiteFooter />
      <BookingBar />
    </>
  );
}

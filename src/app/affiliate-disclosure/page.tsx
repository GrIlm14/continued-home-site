import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
 title: "Affiliate Disclosure",
  alternates: { canonical: "/affiliate-disclosure" },
};

export default function AffiliateDisclosurePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="reading-column px-4 py-12 md:py-16 publication-body text-charcoal">
          <h1 className="publication-heading text-3xl text-center mb-8">
            Affiliate Disclosure
          </h1>
          <div className="flex flex-col gap-5 text-base leading-relaxed">
            <p>
              Continued Home is a participant in affiliate advertising
              programs. When you click links to retailer sites on this
              website and make a purchase, we may earn a commission — at no
              additional cost to you.
            </p>
            <p>
              Our editorial independence matters more to us than any
              commission. Every product we feature is chosen because we
              genuinely believe it is worth your time and money. We only
              recommend products we would use and share in our own homes.
            </p>
            <p>
              Product prices, availability, and terms are set by the retailer
              and may change at any time. Prices are not displayed on this
              site; please visit the retailer for current pricing.
            </p>
            <p>
              As an affiliate partner, we may earn from qualifying purchases.
              Thank you for supporting Continued Home — it is links like
              these that keep the lights on and the coffee brewing.
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
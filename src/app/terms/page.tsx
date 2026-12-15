import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
 title: "Terms & Conditions",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="reading-column px-4 py-12 md:py-16 publication-body text-charcoal">
          <h1 className="publication-heading text-3xl text-center mb-8">
            Terms & Conditions
          </h1>
          <div className="flex flex-col gap-5 text-base leading-relaxed">
            <p>
              By using continuedhome.com you agree to these terms. If you do
              not agree, please do not use the site.
            </p>
            <h2 className="publication-heading text-lg mt-4">Editorial content</h2>
            <p>
              All articles, photography and curated selections are the
              property of Continued Home and may not be reproduced without
              permission. Pinning our images to Pinterest and linking to our
              articles is always welcome — that is what it is for.
            </p>
            <h2 className="publication-heading text-lg mt-4">
              Product information
            </h2>
            <p>
              We curate products we love, but prices, availability and
              retailer terms are controlled entirely by the retailer. Always
              confirm details on the retailer&rsquo;s site before purchasing.
              We are not responsible for orders, shipping, returns or the
              conduct of any retailer.
            </p>
            <h2 className="publication-heading text-lg mt-4">
              Affiliate relationship
            </h2>
            <p>
              Some links on this site are affiliate links; see our Affiliate
              Disclosure for details. This never changes the price you pay.
            </p>
            <h2 className="publication-heading text-lg mt-4">Limitation</h2>
            <p>
              The site is provided &ldquo;as is&rdquo;. We do not warrant that
              it will be uninterrupted or error-free, and our liability is
              limited to the fullest extent permitted by law.
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
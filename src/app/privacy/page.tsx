import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
 title: "Privacy Policy",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="reading-column px-4 py-12 md:py-16 publication-body text-charcoal">
          <h1 className="publication-heading text-3xl text-center mb-8">
            Privacy Policy
          </h1>
          <div className="flex flex-col gap-5 text-base leading-relaxed">
            <p>
              Continued Home respects your privacy. This policy explains what
              information we collect, why we collect it, and how it is used.
            </p>
            <h2 className="publication-heading text-lg mt-4">
              Information we collect
            </h2>
            <p>
              <strong>Newsletter signup:</strong> if you subscribe, we store
              your email address and the date you signed up. We use it to send
              future inspiration and updates — nothing else. You can ask us to
              remove you at any time.
            </p>
            <p>
              <strong>Contact form:</strong> when you message us we store your
              name, email, subject and message so we can reply.
            </p>
            <p>
              <strong>Aggregate analytics:</strong> we record first-party
              counts of page activity and outbound link clicks (for example,
              which products readers click). These records are not linked to
              your identity and contain no personal profiling.
            </p>
            <h2 className="publication-heading text-lg mt-4">
              Cookies & tracking
            </h2>
            <p>
              We do not use third-party advertising trackers, and we do not
              sell your data — ever. A session cookie is used only to keep
              you signed in to our private admin area.
            </p>
            <h2 className="publication-heading text-lg mt-4">
              Your rights
            </h2>
            <p>
              To access, correct, or delete any personal information we hold
              about you, contact us through our contact page and we will
              respond promptly.
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
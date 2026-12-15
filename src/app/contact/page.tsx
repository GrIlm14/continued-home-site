import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {

  title: "Contact",
  description: "Get in touch with Continued Home.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="reading-column px-4 py-12 md:py-16">
          <h1 className="publication-heading text-3xl text-center text-charcoal mb-4">
            Contact
          </h1>
          <p className="text-center text-sm text-muted-foreground mb-10 leading-relaxed">
            Questions, suggestions, or a product you think we would love? We
            read every message.
          </p>
          <ContactForm />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
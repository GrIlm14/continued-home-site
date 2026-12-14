import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="reading-column px-4 py-24 text-center">
          <p className="text-[0.65rem] tracking-[0.2em] uppercase text-retreat mb-4">
            404
          </p>
          <h1 className="publication-heading text-3xl text-charcoal mb-4">
            Page Not Found
          </h1>
          <p className="text-sm text-muted-foreground mb-8">
            The page you&rsquo;re looking for may have moved. Try our search,
            or head back home.
          </p>
          <Link
            href="/"
            className="inline-block px-8 py-3 bg-retreat text-ivory text-xs tracking-[0.16em] uppercase rounded-sm hover:bg-retreat-deep transition-colors"
          >
            Return Home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
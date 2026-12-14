/**
 * Site-wide editorial constants. The six primary navigation items in this
 * exact order are a brand requirement from the gameplan; their slugs match
 * the seeded category rows.
 */

export const SITE_NAME = "Continued Home";
export const SITE_TAGLINE =
  "Continually inspiring home, lifestyle & everyday living.";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.continuedhome.com";

export const PRIMARY_NAV: { slug: string; label: string; href: string }[] = [
  { slug: "home-decor", label: "Home & Decor", href: "/category/home-decor" },
  { slug: "gift-guides", label: "Gift Guides", href: "/category/gift-guides" },
  { slug: "entertaining", label: "Entertaining", href: "/category/entertaining" },
  { slug: "everyday-living", label: "Everyday Living", href: "/category/everyday-living" },
  { slug: "lifestyle", label: "Lifestyle", href: "/category/lifestyle" },
  { slug: "shop", label: "Shop", href: "/shop" },
];

export const LEGAL_PAGES = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/affiliate-disclosure", label: "Affiliate Disclosure" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/contact", label: "Contact" },
];
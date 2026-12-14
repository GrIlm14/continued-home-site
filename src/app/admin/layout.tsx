import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — Continued Home",
  robots: { index: false, follow: false },
};

/**
 * Pass-through layout for the /admin area. The guard + sidebar live in
 * (protected)/layout.tsx so that /admin/login is NOT wrapped by the
 * auth redirect (which would loop).
 */
export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

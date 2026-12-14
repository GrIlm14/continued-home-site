import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — Continued Home",
  robots: { index: false, follow: false },
};

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory px-4">
      {children}
    </div>
  );
}
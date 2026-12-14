"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  ShoppingBag,
  Boxes,
  Images,
  Users,
  Mail,
  BarChart3,
  Settings,
} from "lucide-react";

const ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/articles", label: "Articles", icon: FileText },
  { href: "/admin/collections", label: "Collections", icon: ShoppingBag },
  { href: "/admin/products", label: "Product Library", icon: Boxes },
  { href: "/admin/media", label: "Media Library", icon: Images },
  { href: "/admin/subscribers", label: "Subscribers", icon: Users },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/reports", label: "Affiliate Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
];

export function AdminNav({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  if (mobile) {
    return (
      <nav
        className="md:hidden flex gap-1 overflow-x-auto bg-ivory border-b border-border px-2 py-1"
        aria-label="Admin"
      >
        {ITEMS.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-2 text-xs whitespace-nowrap rounded-sm transition-colors ${
                active
                  ? "bg-retreat text-ivory"
                  : "text-charcoal hover:bg-muted"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="flex-1 p-3 flex flex-col gap-1" aria-label="Admin">
      {ITEMS.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded-sm transition-colors ${
              active
                ? "bg-retreat text-ivory"
                : "text-charcoal hover:bg-muted"
            }`}
            aria-current={active ? "page" : undefined}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
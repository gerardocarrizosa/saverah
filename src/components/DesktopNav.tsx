"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LayoutDashboard, ReceiptText, Wallet } from "lucide-react";
import UserMenu from "@/components/UserMenu";

const navItems = [
  { href: "/dashboard", label: "Panel", icon: LayoutDashboard },
  { href: "/reminders", label: "Recordatorios", icon: Bell },
  { href: "/budget", label: "Presupuesto", icon: Wallet },
  { href: "/expenses", label: "Gastos", icon: ReceiptText },
];

export function DesktopNav() {
  const pathname = usePathname();

  return (
    <div className="hidden md:flex items-center gap-6">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2 text-sm transition-colors ${
              isActive
                ? "text-base-content font-semibold"
                : "text-base-content/70 hover:text-base-content"
            }`}
          >
            <Icon className="w-4 h-4" />
            {item.label}
          </Link>
        );
      })}
      <div className="w-px h-5 bg-base-300" />
      <UserMenu />
    </div>
  );
}

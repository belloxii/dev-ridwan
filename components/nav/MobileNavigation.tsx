"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { useTabParam } from "@/lib/useTabParam";

const items = [
  { label: "Home", href: "/", icon: "Home" },
  { label: "Projects", href: "/?tab=projects", icon: "FolderKanban" },
  { label: "About", href: "/?tab=about", icon: "UserRound" },
  { label: "Contact", href: "/#contact", icon: "Send" },
];

export function MobileNavigation() {
  const pathname = usePathname();
  const tab = useTabParam();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" && !tab;
    if (href.includes("tab=projects")) return pathname === "/" && tab === "projects";
    if (href.includes("tab=about")) return pathname === "/" && tab === "about";
    return pathname.startsWith(href);
  };

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/95 backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-4 px-2 pb-[env(safe-area-inset-bottom)]">
        {items.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                active ? "text-accent" : "text-text-faint hover:text-text-muted"
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                  active ? "bg-accent-soft" : ""
                }`}
              >
                <Icon name={item.icon} size={19} strokeWidth={active ? 2.4 : 2} />
              </span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

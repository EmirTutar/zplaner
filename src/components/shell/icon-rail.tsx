"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  LayoutDashboard,
  NotebookPen,
  Search,
  Settings,
  Sparkles,
} from "lucide-react";
import glass from "@/components/glass/glass.module.css";

const items = [
  { href: "/", key: "dashboard", icon: LayoutDashboard },
  { href: "/agenda", key: "agenda", icon: BookOpen },
  { href: "/notes", key: "notes", icon: NotebookPen },
  { href: "/calendar", key: "calendar", icon: CalendarDays },
  { href: "/vision", key: "vision", icon: Sparkles },
  { href: "/search", key: "search", icon: Search },
  { href: "/settings", key: "settings", icon: Settings },
] as const;

export function IconRail({ labels }: { labels: Record<(typeof items)[number]["key"], string> }) {
  const pathname = usePathname();

  return (
    <>
      <nav
        aria-label="Primary"
        className={`${glass.rail} fixed top-4 left-4 z-20 hidden h-[calc(100dvh-2rem)] w-[72px] flex-col items-center gap-2 py-4 md:flex`}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={labels[item.key]}
              aria-label={labels[item.key]}
              className={glass.tile}
              data-active={active}
              data-tone={item.key}
            >
              <Icon size={20} />
            </Link>
          );
        })}
      </nav>
      <nav
        aria-label="Primary"
        className={`${glass.rail} fixed right-3 bottom-3 left-3 z-20 flex items-center justify-around px-2 py-2 md:hidden`}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={labels[item.key]}
              aria-label={labels[item.key]}
              className={glass.tile}
              data-active={active}
              data-tone={item.key}
            >
              <Icon size={20} />
            </Link>
          );
        })}
      </nav>
    </>
  );
}

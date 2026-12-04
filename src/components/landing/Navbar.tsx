"use client";

import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

interface NavbarProps {
  onNavigate: (selector: string) => void;
}

const NAV_ITEMS = [
  { label: "Automation", href: "#instagram" },
  { label: "Dashboard", href: "#dashboard" },
  { label: "Business", href: "#business" },
  { label: "Kanban", href: "#kanban" },
  { label: "Profile", href: "#profile" },
];

export function Navbar({ onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (href: string) => {
    setMenuOpen(false);
    onNavigate(href);
  };

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6">
      <nav
        aria-label="Primary"
        className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-full bg-background/88 px-3.5 py-2 shadow-[0_8px_30px_rgb(0_0_0/0.06)] backdrop-blur-xl sm:px-6 sm:py-2.5 md:flex md:justify-between"
      >
        <button
          type="button"
          onClick={() => handleNav("#hero")}
          className="flex min-w-0 items-center gap-2 text-left text-sm font-black tracking-tight text-foreground sm:gap-2.5 sm:text-base"
        >
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary sm:h-3 sm:w-3" />
          <span className="truncate">Collaboration Desk</span>
        </button>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => handleNav(item.href)}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-surface-soft hover:text-foreground"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleNav("#early-access")}
            className="inline-flex items-center gap-1 rounded-full bg-surface-ink px-3.5 py-2 text-xs font-bold text-surface-ink-foreground transition-transform duration-300 hover:scale-[1.03] hover:bg-primary sm:gap-1.5 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            <span>Book a Demo</span>
            <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-soft text-foreground md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {menuOpen ? (
        <div className="mx-auto mt-2 flex max-w-6xl flex-wrap gap-2 rounded-[1.75rem] bg-background/96 p-3 shadow-[0_18px_50px_rgb(0_0_0/0.1)] backdrop-blur-xl md:hidden">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => handleNav(item.href)}
              className="rounded-full bg-surface-soft px-4 py-2 text-xs font-bold text-foreground"
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </header>
  );
}
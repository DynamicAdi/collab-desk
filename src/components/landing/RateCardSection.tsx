"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check } from "lucide-react";
import { CREATOR_TIERS, RATE_CARD_OPTIONS } from "@/data/desk-data";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

export function RateCardSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [tierId, setTierId] = useState<(typeof CREATOR_TIERS)[number]["id"]>("pro");
  const [selectedIds, setSelectedIds] = useState<string[]>(["reel", "stories", "usage"]);
  const [sentQuote, setSentQuote] = useState(false);

  const tier = CREATOR_TIERS.find((t) => t.id === tierId) ?? CREATOR_TIERS[1];

  const total = selectedIds.reduce((sum, id) => {
    const item = RATE_CARD_OPTIONS.find((opt) => opt.id === id);
    return sum + (item ? Math.round((item.basePrice * tier.multiplier) / 50) * 50 : 0);
  }, 0);

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      gsap.from("[data-rate-item]", {
        y: 36,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 72%", once: true },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const toggleOption = (id: string) => {
    setSentQuote(false);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <section ref={sectionRef} className="overflow-x-clip px-4 py-20 sm:px-8 sm:py-32 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 grid grid-cols-1 gap-4 lg:mb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="mb-4 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
              10 / Interactive Profile Rate Card
            </p>
            <h2 className="type-display text-foreground uppercase">
              PRICE EVERY <span className="font-maverick-black text-primary">DEAL</span> IN SECONDS.
            </h2>
          </div>
          <p className="max-w-md text-base font-medium text-muted-foreground lg:col-span-4">
            Attach a live rate calculator to your Collaboration Desk profile so brands build their
            own package before they even email you.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Selectable Deliverables */}
          <div className="space-y-3 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {CREATOR_TIERS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setTierId(option.id);
                    setSentQuote(false);
                  }}
                  className={
                    tierId === option.id
                      ? "rounded-full bg-surface-ink px-4 py-2 text-xs font-bold text-surface-ink-foreground sm:px-5 sm:py-2.5 sm:text-sm"
                      : "rounded-full bg-surface-soft px-4 py-2 text-xs font-bold text-foreground hover:bg-surface-muted sm:px-5 sm:py-2.5 sm:text-sm"
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>

            {RATE_CARD_OPTIONS.map((opt) => {
              const active = selectedIds.includes(opt.id);
              const price = Math.round((opt.basePrice * tier.multiplier) / 50) * 50;
              return (
                <button
                  key={opt.id}
                  data-rate-item
                  type="button"
                  onClick={() => toggleOption(opt.id)}
                  className={
                    active
                      ? "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[1.75rem] bg-surface-ink p-5 text-left text-surface-ink-foreground transition-colors sm:px-7 sm:py-6"
                      : "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[1.75rem] bg-surface-soft p-5 text-left text-foreground transition-colors hover:bg-surface-muted/80 sm:px-7 sm:py-6"
                  }
                >
                  <div className="min-w-0">
                    <p className="truncate text-base font-black tracking-tight sm:text-lg">
                      {opt.label}
                    </p>
                    <p
                      className={
                        active
                          ? "mt-0.5 truncate text-xs font-medium text-surface-ink-foreground/70 sm:text-sm"
                          : "mt-0.5 truncate text-xs font-medium text-muted-foreground sm:text-sm"
                      }
                    >
                      {opt.detail}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-maverick-black text-xl tabular-nums sm:text-2xl">
                      ${price.toLocaleString("en-US")}
                    </span>
                    <span
                      className={
                        active
                          ? "flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground"
                          : "flex h-7 w-7 items-center justify-center rounded-full bg-background text-muted-foreground"
                      }
                    >
                      {active ? <Check className="h-4 w-4" /> : "+"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Live Summary Card */}
          <div className="flex flex-col justify-between rounded-[2.25rem] bg-primary p-7 text-primary-foreground sm:rounded-[2.5rem] sm:p-10 lg:col-span-5">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] uppercase opacity-85">
                Estimated Campaign Package
              </p>
              <p className="font-maverick-black mt-5 text-6xl leading-none tabular-nums sm:text-7xl lg:text-8xl">
                ${total.toLocaleString("en-US")}
              </p>
              <p className="mt-4 text-sm font-semibold opacity-90 sm:text-base">
                {selectedIds.length === 0
                  ? "Select deliverables on the left to build a live brand quote."
                  : `${selectedIds.length} deliverable${selectedIds.length > 1 ? "s" : ""} selected · ${tier.label} rate tier`}
              </p>
            </div>

            <div className="mt-10 space-y-3">
              <div className="rounded-2xl bg-surface-ink/15 p-4 text-xs font-semibold sm:text-sm">
                Auto-converts into a Kanban brief + Net-15 invoice the moment a brand approves.
              </div>
              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={() => setSentQuote(true)}
                className="w-full rounded-full bg-surface-ink px-6 py-4 text-sm font-bold text-surface-ink-foreground transition-transform duration-300 hover:scale-[1.02] disabled:opacity-45 sm:text-base"
              >
                {sentQuote ? "Sample Quote Saved to Desk ✓" : "Preview Brand Quote"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
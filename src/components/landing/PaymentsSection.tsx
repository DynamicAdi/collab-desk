"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check } from "lucide-react";
import { INVOICES_LIST } from "@/data/desk-data";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

export function PaymentsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const [remindedIds, setRemindedIds] = useState<string[]>([]);

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      const counter = { value: 0 };
      gsap.to(counter, {
        value: 48900,
        duration: 1.5,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 72%",
          once: true,
        },
        onUpdate: () => {
          if (totalRef.current) {
            totalRef.current.textContent = `$${Math.round(counter.value).toLocaleString("en-US")}`;
          }
        },
      });

      gsap.from("[data-invoice-slip]", {
        y: 55,
        rotate: -2,
        opacity: 0,
        duration: 0.75,
        stagger: 0.11,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 68%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const sendReminder = (id: string) => {
    setRemindedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <section ref={sectionRef} className="px-4 py-16 sm:px-10 sm:py-32 lg:px-14">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <p className="mb-4 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
            07 / Payments & Invoices
          </p>
          <h2 className="type-display text-foreground uppercase">
            GET <span className="font-maverick-black text-primary">PAID</span> ON TIME.
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed font-medium text-muted-foreground sm:text-lg">
            Generate clean branded invoices straight from completed Kanban deliverables. Automatic
            gentle follow-ups chase late Net-30 checks for you.
          </p>

          <div className="mt-10 rounded-[2.25rem] bg-surface-soft p-8">
            <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
              Q4 Cleared & Scheduled
            </p>
            <p className="mt-3 text-5xl font-black tracking-tight text-foreground tabular-nums sm:text-6xl">
              <span ref={totalRef}>$48,900</span>
            </p>
            <p className="mt-2 text-sm font-semibold text-primary">
              4 brand invoices · 0 overdue chases
            </p>
          </div>
        </div>

        <div className="space-y-3.5 lg:col-span-7">
          {INVOICES_LIST.map((inv) => {
            const reminded = remindedIds.includes(inv.id);
            return (
              <div
                key={inv.id}
                data-invoice-slip
                className="flex flex-col justify-between gap-4 rounded-[1.75rem] bg-surface-soft p-5 transition-colors hover:bg-surface-muted/70 sm:flex-row sm:items-center sm:rounded-[2rem] sm:px-8 sm:py-7"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-bold tracking-[0.14em] text-muted-foreground">
                      {inv.number}
                    </span>
                    <span className="text-xs font-bold text-primary">{inv.date}</span>
                  </div>
                  <p className="mt-1.5 truncate text-lg font-black tracking-tight text-foreground sm:text-2xl">
                    {inv.brand}
                  </p>
                  <p className="truncate text-sm font-medium text-muted-foreground">{inv.campaign}</p>
                </div>

                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:shrink-0 sm:justify-end sm:gap-4">
                  <p className="font-maverick-black text-2xl tracking-tight text-foreground tabular-nums sm:text-3xl">
                    ${inv.amount.toLocaleString("en-US")}
                  </p>

                  {inv.status === "pending" ? (
                    <button
                      type="button"
                      onClick={() => sendReminder(inv.id)}
                      className={
                        reminded
                          ? "inline-flex items-center gap-1.5 rounded-full bg-surface-ink px-4 py-2 text-xs font-bold text-surface-ink-foreground"
                          : "rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition-transform hover:scale-105"
                      }
                    >
                      {reminded ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Reminded</span>
                        </>
                      ) : (
                        <span>Send Reminder</span>
                      )}
                    </button>
                  ) : (
                    <span
                      className={
                        inv.status === "paid"
                          ? "rounded-full bg-surface-ink px-4 py-2 text-xs font-bold text-surface-ink-foreground uppercase"
                          : "rounded-full bg-background px-4 py-2 text-xs font-bold text-foreground uppercase"
                      }
                    >
                      {inv.status}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
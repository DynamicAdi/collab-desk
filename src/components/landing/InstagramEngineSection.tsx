"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { IG_CAPABILITIES } from "@/data/desk-data";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

export function InstagramEngineSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(IG_CAPABILITIES[0]?.id ?? "schedule");
  const active = IG_CAPABILITIES.find((item) => item.id === activeId) ?? IG_CAPABILITIES[0];

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      gsap.to("[data-rail-left]", {
        xPercent: -16,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.7,
        },
      });

      gsap.to("[data-rail-right]", {
        xPercent: 14,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.7,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!panelRef.current) return;
    gsap.fromTo(
      panelRef.current,
      { opacity: 0.25, y: 18 },
      { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" },
    );
  }, [activeId]);

  if (!active) return null;

  return (
    <section id="instagram" ref={sectionRef} className="overflow-hidden py-16 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-10 lg:px-14">
        <p className="mb-6 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
          02 / Social & Instagram Engine
        </p>
      </div>

      <div className="space-y-1 select-none">
        <div
          data-rail-left
          className="type-monument flex whitespace-nowrap text-foreground uppercase"
        >
          <span>SCHEDULE&nbsp;</span>
          <span className="font-maverick-thin text-primary">POSTS&nbsp;</span>
          <span>SCHEDULE&nbsp;</span>
          <span className="font-maverick-thin text-primary">POSTS</span>
        </div>
        <div
          data-rail-right
          className="type-monument -ml-28 flex whitespace-nowrap text-foreground uppercase"
        >
          <span className="font-maverick-thin">AUTO DM&nbsp;</span>
          <span className="text-primary">•&nbsp;</span>
          <span>COMMENTS&nbsp;</span>
          <span className="font-maverick-thin">CONNECT&nbsp;</span>
          <span className="text-primary">•</span>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl px-4 sm:mt-20 sm:px-10 lg:px-14">
        <div className="flex flex-wrap gap-2 sm:gap-2.5">
          {IG_CAPABILITIES.map((cap) => {
            const isActive = cap.id === active.id;
            return (
              <button
                key={cap.id}
                type="button"
                onClick={() => setActiveId(cap.id)}
                className={
                  isActive
                    ? "rounded-full bg-surface-ink px-4 py-2.5 text-xs font-bold text-surface-ink-foreground transition-all sm:px-6 sm:py-3.5 sm:text-sm"
                    : "rounded-full bg-surface-soft px-4 py-2.5 text-xs font-bold text-foreground transition-colors hover:bg-surface-muted sm:px-6 sm:py-3.5 sm:text-sm"
                }
              >
                {cap.label}
              </button>
            );
          })}
        </div>

        <div
          ref={panelRef}
          className="mt-5 grid grid-cols-1 gap-6 rounded-[2rem] bg-surface-soft p-6 sm:mt-6 sm:rounded-[2.5rem] sm:p-12 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7">
            <p className="font-maverick-black text-4xl tracking-tight text-primary sm:text-6xl">
              {active.metric}
            </p>
            <h3 className="type-subdisplay mt-4 text-foreground">{active.headline}</h3>
            <p className="mt-4 max-w-xl text-base leading-relaxed font-medium text-muted-foreground sm:text-lg">
              {active.detail}
            </p>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <div className="rounded-[1.75rem] bg-background p-5">
              <p className="text-xs font-bold tracking-[0.16em] text-muted-foreground uppercase">
                Trigger
              </p>
              <p className="mt-1.5 text-base font-bold text-foreground">{active.trigger}</p>
            </div>
            <div className="rounded-[1.75rem] bg-surface-ink p-5 text-surface-ink-foreground">
              <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
                Automated Action
              </p>
              <p className="mt-1.5 text-base font-semibold">{active.response}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
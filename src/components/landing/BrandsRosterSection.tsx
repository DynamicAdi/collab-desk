"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { BRAND_ROSTER_BOTTOM, BRAND_ROSTER_TOP } from "@/data/desk-data";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

export function BrandsRosterSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      gsap.to("[data-roster-shift]", {
        xPercent: -8,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const topTrack = [...BRAND_ROSTER_TOP, ...BRAND_ROSTER_TOP];
  const bottomTrack = [...BRAND_ROSTER_BOTTOM, ...BRAND_ROSTER_BOTTOM];

  return (
    <section ref={sectionRef} className="overflow-hidden py-16 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-10 lg:px-14">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-14 lg:flex-row lg:items-end">
          <div>
            <p className="mb-4 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
              11 / Worked With Showcase
            </p>
            <h2 className="type-display text-foreground uppercase">
              BRANDS <span className="font-maverick-thin text-primary">TRUSTED</span> BY.
            </h2>
          </div>
          <p className="max-w-sm text-base font-medium text-muted-foreground">
            Display every brand partnership automatically on your public Collaboration Desk link so
            new sponsors see proof in two seconds.
          </p>
        </div>
      </div>

      <div data-roster-shift className="space-y-3 sm:space-y-4">
        <div className="flex w-max gap-3 animate-marquee-left sm:gap-4">
          {topTrack.map((brand, idx) => (
            <div
              key={`top-${brand}-${idx}`}
              className={
                idx % 3 === 1
                  ? "rounded-full bg-surface-ink px-6 py-3.5 text-xl font-black tracking-tight text-surface-ink-foreground sm:px-12 sm:py-6 sm:text-4xl"
                  : "rounded-full bg-surface-soft px-6 py-3.5 text-xl font-black tracking-tight text-foreground sm:px-12 sm:py-6 sm:text-4xl"
              }
            >
              <span className={idx % 2 === 0 ? "font-maverick-black" : ""}>{brand}</span>
            </div>
          ))}
        </div>

        <div className="flex w-max gap-3 animate-marquee-right sm:gap-4">
          {bottomTrack.map((brand, idx) => (
            <div
              key={`bot-${brand}-${idx}`}
              className={
                idx % 4 === 2
                  ? "rounded-full bg-primary px-6 py-3.5 text-xl font-black tracking-tight text-primary-foreground sm:px-12 sm:py-6 sm:text-4xl"
                  : "rounded-full bg-surface-soft px-6 py-3.5 text-xl font-black tracking-tight text-foreground sm:px-12 sm:py-6 sm:text-4xl"
              }
            >
              <span className={idx % 2 === 1 ? "font-maverick-thin" : ""}>{brand}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-14 max-w-7xl px-5 sm:px-10 lg:px-14">
        <div className="flex flex-col items-start justify-between gap-4 rounded-[2rem] bg-surface-soft p-6 sm:flex-row sm:items-center sm:px-10 sm:py-7">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
              Your Live Creator URL
            </p>
            <p className="mt-1 text-xl font-black tracking-tight text-foreground sm:text-2xl">
              collaborationdesk.io/<span className="text-primary">yourname</span>
            </p>
          </div>
          <span className="rounded-full bg-background px-5 py-2.5 text-xs font-bold tracking-[0.14em] text-foreground uppercase">
            Auto-Updated From Completed Deals
          </span>
        </div>
      </div>
    </section>
  );
}
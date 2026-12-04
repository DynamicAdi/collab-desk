"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

const WEEK_SLOTS = [
  { day: "MON", label: "Reel · 18:00", live: true },
  { day: "WED", label: "Carousel · 12:30", live: true },
  { day: "FRI", label: "Reel · 19:00", live: false },
];

export function BentoGridSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-bento-card]",
        {
          opacity: 0,
          y: 48,
          scale: 0.94,
          clipPath: "inset(8% 0% 0% 0% round 2rem)",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          clipPath: "inset(0% 0% 0% 0% round 2rem)",
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 72%",
            once: true,
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="px-5 py-24 sm:px-10 sm:py-32 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-4 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
              03 / Creator Bento
            </p>
            <h2 className="type-display text-foreground uppercase">
              ALWAYS <span className="font-maverick-thin text-primary">ON.</span>
            </h2>
          </div>
          <p className="max-w-sm text-base font-medium text-muted-foreground">
            Every creator signal — scheduled posts, comment replies, auto DMs, and connected
            accounts — orchestrated in one calm layout.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          <div
            data-bento-card
            className="flex flex-col justify-between rounded-[2.25rem] bg-surface-ink p-8 text-surface-ink-foreground sm:p-10 md:col-span-7"
          >
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
                Scheduled Posting Queue
              </p>
              <span className="font-maverick-black text-5xl leading-none sm:text-7xl">24/7</span>
            </div>

            <div className="mt-10 space-y-2.5">
              {WEEK_SLOTS.map((slot) => (
                <div
                  key={slot.day}
                  className="flex items-center justify-between rounded-2xl bg-background/10 px-5 py-3.5"
                >
                  <span className="text-xs font-bold tracking-[0.16em] text-primary">
                    {slot.day}
                  </span>
                  <span className="text-sm font-semibold">{slot.label}</span>
                  <span className="rounded-full bg-background/15 px-3 py-1 text-xs font-bold">
                    {slot.live ? "Queued" : "Draft"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            data-bento-card
            className="flex flex-col justify-between rounded-[2.25rem] bg-primary p-8 text-primary-foreground sm:p-10 md:col-span-5"
          >
            <p className="text-xs font-bold tracking-[0.18em] uppercase opacity-85">
              Auto DM Replies
            </p>
            <div className="my-8">
              <p className="font-maverick-black text-7xl leading-none sm:text-8xl">0.4s</p>
              <p className="mt-4 text-xl font-bold tracking-tight">
                Keyword detected. Affiliate link & code delivered before they close the Reel.
              </p>
            </div>
            <p className="text-sm font-semibold opacity-85">Zero robotic templates. Pure voice.</p>
          </div>

          <div
            data-bento-card
            className="flex flex-col justify-between rounded-[2.25rem] bg-surface-soft p-8 sm:p-10 md:col-span-4"
          >
            <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
              Auto Comments
            </p>
            <div className="mt-8">
              <p className="text-5xl font-black tracking-tight text-foreground sm:text-6xl">
                4.2<span className="text-primary">×</span>
              </p>
              <p className="mt-3 text-base font-medium text-muted-foreground">
                Faster first-hour comment velocity with randomized creator-written responses.
              </p>
            </div>
          </div>

          <div
            data-bento-card
            className="flex flex-col justify-between rounded-[2.25rem] bg-surface-soft p-8 sm:p-10 md:col-span-4"
          >
            <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
              Connections
            </p>
            <div className="mt-8">
              <p className="font-maverick-black text-4xl tracking-tight text-foreground sm:text-5xl">
                ONE TAP
              </p>
              <p className="mt-3 text-base font-medium text-muted-foreground">
                Official Meta connection linking your main handle, studio page, and podcast account.
              </p>
            </div>
          </div>

          <div
            data-bento-card
            className="flex flex-col justify-between rounded-[2.25rem] bg-surface-ink p-8 text-surface-ink-foreground sm:p-10 md:col-span-4"
          >
            <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
              Time Reclaimed
            </p>
            <div className="mt-8">
              <p className="text-5xl font-black tracking-tight sm:text-6xl">
                14<span className="font-maverick-thin ml-1 text-primary">HRS</span>
              </p>
              <p className="mt-3 text-base font-medium text-surface-ink-foreground/75">
                Saved every week from manual inbox replies and late-night upload checks.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
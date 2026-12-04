"use client";


import { useEffect, useRef } from "react";
import gsap from "gsap";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

const IMPACT_STATS = [
  { figure: "01", label: "Unified Desk", note: "Social channels, deals, Kanban, invoices & portfolio." },
  { figure: "00", label: "Missed Follow-Ups", note: "Auto DM rules & automated invoice reminders." },
  { figure: "10×", label: "Faster Pitching", note: "Share live viral reels & brand proof in one tap." },
];

export function ComparisonScaleSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      if (canvasRef.current) {
        gsap.fromTo(
          canvasRef.current,
          { scale: 0.9, borderRadius: "4rem" },
          {
            scale: 1,
            borderRadius: "2.5rem",
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 85%",
              end: "top 25%",
              scrub: 0.7,
            },
          },
        );
      }

      gsap.from("[data-impact-stat]", {
        y: 44,
        opacity: 0,
        duration: 0.85,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 55%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="px-4 py-16 sm:px-8 sm:py-32 lg:px-12">
      <div
        ref={canvasRef}
        className="mx-auto max-w-7xl rounded-[2rem] bg-surface-ink px-5 py-12 text-surface-ink-foreground sm:rounded-[2.5rem] sm:px-12 sm:py-24 lg:px-16"
      >
        <p className="mb-6 text-xs font-bold tracking-[0.2em] text-primary uppercase">
          12 / Before & After
        </p>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="type-display uppercase">
              DROP FIVE <span className="font-maverick-thin text-primary">APPS.</span> KEEP ONE DESK.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed font-medium text-surface-ink-foreground/75 sm:text-lg">
              Stop duct-taping a scheduler, a DM bot, a messy spreadsheet, a PDF invoice generator,
              and a broken link-in-bio media kit.
            </p>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-3">
          {IMPACT_STATS.map((stat) => (
            <div
              key={stat.label}
              data-impact-stat
              className="rounded-[2rem] bg-background/8 p-8 sm:p-10"
            >
              <p className="font-maverick-black text-7xl leading-none text-primary sm:text-8xl">
                {stat.figure}
              </p>
              <h3 className="mt-6 text-2xl font-black tracking-tight">{stat.label}</h3>
              <p className="mt-2.5 text-sm leading-relaxed font-medium text-surface-ink-foreground/70">
                {stat.note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { BUSINESS_PILLARS } from "@/data/desk-data";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

export function BusinessHubSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]");
      cards.forEach((card, index) => {
        const nextCard = cards[index + 1];
        if (!nextCard) return;
        gsap.to(card, {
          scale: 0.94,
          opacity: 0.55,
          ease: "none",
          scrollTrigger: {
            trigger: nextCard,
            start: "top 85%",
            end: "top 25%",
            scrub: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="business" ref={sectionRef} className="px-4 py-16 sm:px-10 sm:py-32 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 max-w-4xl sm:mb-14">
          <p className="mb-4 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
            05 / Creator Business Desk
          </p>
          <h2 className="type-display text-foreground uppercase">
            RUN YOUR <span className="font-maverick-black text-primary">BRANDS</span> LIKE A STUDIO.
          </h2>
        </div>

        <div className="space-y-4 sm:space-y-6">
          {BUSINESS_PILLARS.map((pillar, idx) => {
            const isDark = idx === 1;
            return (
              <article
                key={pillar.index}
                data-stack-card
                style={{ top: `${5.5 + idx * 1.4}rem` }}
                className={
                  isDark
                    ? "rounded-[2rem] bg-surface-ink p-6 text-surface-ink-foreground sm:rounded-[2.5rem] sm:p-12 md:sticky lg:p-16"
                    : "rounded-[2rem] bg-surface-soft p-6 text-foreground sm:rounded-[2.5rem] sm:p-12 md:sticky lg:p-16"
                }
              >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
                  <div className="lg:col-span-3">
                    <span
                      className={
                        isDark
                          ? "font-maverick-thin block text-7xl leading-none text-primary sm:text-9xl"
                          : "font-maverick-black block text-7xl leading-none text-foreground sm:text-9xl"
                      }
                    >
                      {pillar.index}
                    </span>
                  </div>

                  <div className="lg:col-span-6">
                    <p
                      className={
                        isDark
                          ? "text-xs font-bold tracking-[0.2em] text-primary uppercase"
                          : "text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase"
                      }
                    >
                      {pillar.tag}
                    </p>
                    <h3 className="type-subdisplay mt-4">{pillar.title}</h3>
                    <p
                      className={
                        isDark
                          ? "mt-4 max-w-xl text-base leading-relaxed font-medium text-surface-ink-foreground/75 sm:text-lg"
                          : "mt-4 max-w-xl text-base leading-relaxed font-medium text-muted-foreground sm:text-lg"
                      }
                    >
                      {pillar.summary}
                    </p>
                  </div>

                  <div className="lg:col-span-3 lg:text-right">
                    <span
                      className={
                        isDark
                          ? "inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
                          : "inline-block rounded-full bg-background px-5 py-2.5 text-sm font-bold text-foreground"
                      }
                    >
                      {pillar.highlight}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
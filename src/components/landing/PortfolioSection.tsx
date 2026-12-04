"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Play } from "lucide-react";
import halftoneCamera from "@/assets/halftone-camera.png";
import { VIRAL_SHOWCASE, type ViralShowcaseItem } from "@/data/desk-data";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

type FilterValue = "All" | ViralShowcaseItem["platform"];
const FILTERS: FilterValue[] = ["All", "Reels", "Shorts", "TikTok"];

export function PortfolioSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<FilterValue>("All");

  const visibleItems =
    filter === "All" ? VIRAL_SHOWCASE : VIRAL_SHOWCASE.filter((item) => item.platform === filter);

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      if (cameraRef.current) {
        gsap.fromTo(
          cameraRef.current,
          { y: 40, rotate: -5 },
          {
            y: -45,
            rotate: 4,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.9,
            },
          },
        );
      }

      gsap.from("[data-viral-grid]", {
        y: 48,
        opacity: 0,
        duration: 0.85,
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

  return (
    <section id="portfolio" ref={sectionRef} className="overflow-hidden px-4 py-16 sm:px-10 sm:py-32 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="mb-4 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
              09 / Creator Portfolio
            </p>
            <h2 className="type-display text-foreground uppercase">
              YOUR MOST <span className="font-maverick-black text-primary">VIRAL</span> REELS &
              SHORTS.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed font-medium text-muted-foreground sm:text-lg">
              Publish one minimalist media kit link showcasing your breakout Instagram Reels,
              YouTube Shorts, and TikToks — always live, never a stale PDF.
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {FILTERS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  className={
                    filter === option
                      ? "rounded-full bg-surface-ink px-5 py-2.5 text-sm font-bold text-surface-ink-foreground"
                      : "rounded-full bg-surface-soft px-5 py-2.5 text-sm font-bold text-foreground transition-colors hover:bg-surface-muted"
                  }
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div ref={cameraRef} className="mx-auto w-48 sm:w-72 lg:col-span-4 lg:w-full">
            <img
              src={halftoneCamera.src}
              alt="Halftone cinema camera and creator smartphone cutout"
              className="halftone-cutout h-auto w-full object-contain"
            />
          </div>
        </div>

        <div data-viral-grid className="mt-10 grid grid-cols-1 gap-4 sm:mt-14 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {visibleItems.map((clip, idx) => {
            const isFeatured = idx === 0;
            return (
              <article
                key={clip.id}
                data-viral-card
                className={
                  isFeatured
                    ? "group flex min-h-[290px] flex-col justify-between rounded-[2rem] bg-surface-ink p-6 text-surface-ink-foreground transition-transform duration-300 hover:-translate-y-2 sm:min-h-[370px] sm:rounded-[2.25rem] sm:p-7"
                    : "group flex min-h-[290px] flex-col justify-between rounded-[2rem] bg-surface-soft p-6 text-foreground transition-transform duration-300 hover:-translate-y-2 sm:min-h-[370px] sm:rounded-[2.25rem] sm:p-7"
                }
              >
                <div className="flex items-center justify-between">
                  <span
                    className={
                      isFeatured
                        ? "rounded-full bg-primary px-3.5 py-1 text-xs font-bold text-primary-foreground"
                        : "rounded-full bg-background px-3.5 py-1 text-xs font-bold text-foreground"
                    }
                  >
                    {clip.platform}
                  </span>
                  <span
                    className={
                      isFeatured
                        ? "flex h-10 w-10 items-center justify-center rounded-full bg-background/15 transition-transform group-hover:scale-110"
                        : "flex h-10 w-10 items-center justify-center rounded-full bg-background transition-transform group-hover:scale-110"
                    }
                  >
                    <Play className="h-4 w-4 fill-current" />
                  </span>
                </div>

                <div className="my-8">
                  <p
                    className={
                      isFeatured
                        ? "font-maverick-black text-6xl leading-none text-primary sm:text-7xl"
                        : "font-maverick-black text-6xl leading-none text-foreground sm:text-7xl"
                    }
                  >
                    {clip.views}
                  </p>
                  <p className="mt-2 text-xs font-bold tracking-[0.14em] uppercase opacity-65">
                    {clip.saves} · {clip.ratio}
                  </p>
                </div>

                <div>
                  <p className="text-lg leading-snug font-bold">{clip.title}</p>
                  <p className="mt-2 text-xs font-bold tracking-[0.16em] text-primary uppercase">
                    {clip.brand}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
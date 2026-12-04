"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import gsap from "gsap";
import { ArrowDownRight } from "lucide-react";
import halftoneMic from "@/assets/halftone-mic.png";
import hero3dCreator from "@/assets/hero-3d-creator.png";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

interface HeroSectionProps {
  onNavigate: (selector: string) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const rightBoxRef = useRef<HTMLDivElement>(null);
  const hero3dImgRef = useRef<HTMLImageElement>(null);
  const peekPngRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      gsap.from("[data-hero-line]", {
        yPercent: 115,
        duration: 1,
        stagger: 0.1,
        ease: "power4.out",
        clearProps: "transform",
      });

      gsap.from("[data-hero-fade]", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        delay: 0.25,
        stagger: 0.1,
        ease: "power3.out",
      });

      gsap.from("[data-hero-bento]", {
        y: 44,
        scale: 0.96,
        opacity: 0,
        duration: 0.95,
        delay: 0.2,
        stagger: 0.12,
        ease: "power3.out",
      });

      if (hero3dImgRef.current && sectionRef.current) {
        gsap.fromTo(
          hero3dImgRef.current,
          { scale: 1.04, y: 0 },
          {
            scale: 1.13,
            y: -36,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          },
        );
      }

      if (peekPngRef.current && sectionRef.current) {
        gsap.fromTo(
          peekPngRef.current,
          { y: 6, rotate: -4 },
          {
            y: -26,
            rotate: 5,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.7,
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const box = rightBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(box, {
      rotateY: relX * 8,
      rotateX: -relY * 8,
      transformPerspective: 1100,
      duration: 0.5,
      ease: "power2.out",
    });
  };

  const handlePointerLeave = () => {
    if (!rightBoxRef.current) return;
    gsap.to(rightBoxRef.current, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.7,
      ease: "power3.out",
    });
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative overflow-x-clip px-4 pt-20 pb-8 sm:px-8 sm:pt-28 sm:pb-10 lg:px-12"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* Left Column: Open text on top (no box) + rounded bento row on bottom */}
        <div className="flex flex-col justify-between gap-6 sm:gap-8 lg:col-span-6">
          {/* Left Top — pure typography without any box */}
          <div className="pt-2 sm:pt-4">
            <p
              data-hero-fade
              className="mb-5 inline-flex items-center gap-2 rounded-full bg-surface-soft px-4 py-1.5 text-xs font-bold tracking-[0.18em] text-foreground uppercase"
            >
              <span className="h-2 w-2 rounded-full bg-primary" />
              Collaboration Desk · Creator OS
            </p>

            <h1 className="type-hero-bento text-foreground uppercase">
              <span className="block overflow-hidden pb-1">
                <span data-hero-line className="block">
                  CREATE
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span data-hero-line className="font-maverick-black block text-primary">
                  WITHOUT
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span data-hero-line className="block">
                  CHAOS<span className="text-primary">.</span>
                </span>
              </span>
            </h1>

            <p
              data-hero-fade
              className="mt-5 max-w-lg text-base leading-relaxed font-medium text-muted-foreground sm:text-lg"
            >
              Built for every social media influencer—run content automation, brand deals, Kanban
              deliverables, invoices, and your cross-platform viral portfolio from one desk.
            </p>
          </div>

          {/* Left Bottom — 2-tile bento row: Obsidian CTA box + Peeking halftone PNG box */}
          <div className="grid grid-cols-1 gap-3.5 pt-2 sm:grid-cols-12 sm:gap-4 sm:pt-8">
            <div
              data-hero-bento
              className="flex flex-col justify-between rounded-[2.25rem] bg-surface-ink p-6 text-surface-ink-foreground sm:col-span-7 sm:p-7"
            >
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-primary uppercase">
                  Creator Workspace
                </p>
                <p className="mt-3 text-xl leading-snug font-bold tracking-tight sm:text-2xl">
                  Every platform, brand deal & viral reel — all in sync.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate("#early-access")}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition-transform duration-300 hover:scale-[1.03]"
                >
                  <span>Book a Demo</span>
                  <ArrowDownRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("#instagram")}
                  className="rounded-full bg-background/12 px-5 py-3 text-sm font-bold text-surface-ink-foreground transition-colors hover:bg-background/20"
                >
                  Explore
                </button>
              </div>
            </div>

            <div
              data-hero-bento
              className="relative flex min-h-[175px] flex-row items-center justify-between gap-4 overflow-visible rounded-[2.25rem] bg-surface-soft p-5 sm:min-h-[220px] sm:flex-col sm:items-stretch sm:p-6 sm:col-span-5"
            >
              <div className="order-2 flex shrink-0 justify-center sm:order-1 sm:-mt-16">
                <img
                  ref={peekPngRef}
                  src={halftoneMic.src}
                  alt="Halftone studio microphone cutout"
                  className="halftone-cutout h-28 w-auto object-contain sm:h-44"
                />
              </div>

              <div className="order-1 min-w-0 sm:order-2 sm:mt-2">
                <p className="font-maverick-black text-4xl leading-none text-foreground sm:text-5xl">
                  24/7
                </p>
                <p className="mt-1.5 text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase">
                  Creators · Brands · Deals
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Full-height big rounded 3D showcase box */}
        <div className="lg:col-span-6">
          <div
            ref={rightBoxRef}
            data-hero-bento
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="relative flex h-full min-h-[390px] flex-col justify-between overflow-hidden rounded-[2.25rem] bg-primary p-5 will-change-transform sm:min-h-[560px] sm:rounded-[2.5rem] sm:p-8 lg:min-h-[680px]"
          >
            <img
              ref={hero3dImgRef}
              src={hero3dCreator.src}
              alt="3D black, white, and orange creator studio microphone, lens, and floating workspace cards"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
            />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-surface-ink/90 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-surface-ink-foreground uppercase backdrop-blur-md sm:px-4 sm:py-2 sm:text-xs">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Live Creator Desk
              </span>
              <span className="font-maverick-black shrink-0 rounded-full bg-background/95 px-3.5 py-1 text-xs text-foreground backdrop-blur-md sm:px-4 sm:py-1.5 sm:text-sm">
                0.4s DM
              </span>
            </div>

            <div className="relative z-10 mt-auto grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2.5 sm:flex sm:flex-wrap sm:justify-between sm:gap-3">
              <div className="min-w-0 max-w-[235px] rounded-[1.5rem] bg-background/95 p-4 shadow-[0_24px_60px_rgb(0_0_0/0.2)] backdrop-blur-md sm:rounded-[1.75rem] sm:p-5 xl:max-w-[280px]">
                <p className="font-maverick-black text-3xl leading-none text-foreground sm:text-5xl">
                  14 HRS
                </p>
                <p className="mt-1 text-[11px] leading-snug font-bold text-muted-foreground sm:mt-1.5 sm:text-xs">
                  Reclaimed every week across social automation, Kanban & invoices.
                </p>
              </div>

              <div className="shrink-0 rounded-[1.35rem] bg-surface-ink/92 px-4 py-3 text-surface-ink-foreground backdrop-blur-md sm:rounded-[1.5rem] sm:px-5 sm:py-4">
                <p className="text-[10px] font-bold tracking-[0.18em] text-primary uppercase">
                  Viral Portfolio
                </p>
                <p className="font-maverick-black mt-1 text-xl leading-none sm:text-2xl">4.8M+</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
"use client";


import { useEffect, useRef } from "react";
import gsap from "gsap";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";
import { LucidePhoneOutgoing } from "lucide-react";

interface FinaleCtaSectionProps {
  onNavigate: (selector: string) => void;
}

export function FinaleCtaSection({ onNavigate }: FinaleCtaSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      gsap.from("[data-finale-word]", {
        yPercent: 115,
        duration: 1,
        stagger: 0.12,
        ease: "power4.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 72%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer id="early-access" ref={sectionRef} className="px-4 pt-16 pb-10 sm:px-10 sm:pt-32 sm:pb-12 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <div className="rounded-[2rem] bg-surface-soft px-5 py-10 sm:rounded-[2.5rem] sm:px-12 sm:py-16 lg:px-14 lg:py-20">
          <p className="mb-6 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
            13 / Book a Demo Call
          </p>

          <div className="grid place-items-center">
            <div className="lg:col-span-5">
              <h2 className="type-monument text-foreground uppercase">
                <span className="block overflow-hidden pb-1">
                  <span data-finale-word className="block">
                    BOOK YOUR
                  </span>
                </span>
                <span className="block overflow-hidden pb-2">
                  <span data-finale-word className="font-maverick-black block text-primary">
                    DEMO CALL.
                  </span>
                </span>
              </h2>
            <div className="flex justify-between items-end">

              <p className="mt-5 max-w-md text-base leading-relaxed font-medium text-muted-foreground">
                Want a live walkthrough or ready to purchase Collaboration Desk? Leave your details
                and preferred time.
              </p>
              <a
              href={"https://wa.me/+916283485334?text=Hi%20Collaboration%20Desk%2C%20I%20would%20like%20to%20book%20a%20demo%20call."}
              className="text-white bg-primary px-8 py-4 rounded-full underline-none flex items-center gap-2 hover:bg-primary/15 hover:text-primary hover:font-medium cursor-pointer transition-colors duration-300">
                Book a call <LucidePhoneOutgoing size={18} strokeWidth={1.6} />
              </a>
            </div>
            </div>

          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-8 px-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-maverick-black text-3xl tracking-tight text-foreground uppercase sm:text-5xl">
              COLLABORATION DESK<span className="text-primary">.</span>
            </p>
            <p className="mt-2 text-sm font-medium text-muted-foreground">
              Built for social media influencers who treat creativity like a business.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm font-bold text-muted-foreground">
            <button type="button" onClick={() => onNavigate("#instagram")} className="hover:text-foreground">
              Automation
            </button>
            <button type="button" onClick={() => onNavigate("#dashboard")} className="hover:text-foreground">
              Dashboard
            </button>
            <button type="button" onClick={() => onNavigate("#business")} className="hover:text-foreground">
              Business
            </button>
            <button type="button" onClick={() => onNavigate("#kanban")} className="hover:text-foreground">
              Kanban
            </button>
            <button type="button" onClick={() => onNavigate("#profile")} className="hover:text-foreground">
              Profile
            </button>
            <span className="text-foreground">© 2026</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
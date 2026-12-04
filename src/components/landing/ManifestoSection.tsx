"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

const MANIFESTO_WORDS = [
  { text: "One", accent: false },
  { text: "calm", accent: false },
  { text: "desk", accent: false },
  { text: "for", accent: false },
  { text: "every", accent: false },
  { text: "creator's", accent: true },
  { text: "content,", accent: false },
  { text: "brand", accent: true },
  { text: "deals,", accent: false },
  { text: "Kanban", accent: true },
  { text: "deliverables,", accent: false },
  { text: "invoices,", accent: true },
  { text: "and", accent: false },
  { text: "viral", accent: true },
  { text: "portfolio.", accent: false },
];

export function ManifestoSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-manifesto-word]",
        { opacity: 0.14, y: 14 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            end: "bottom 55%",
            scrub: 0.6,
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="px-5 py-28 sm:px-10 sm:py-40 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <p className="mb-8 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
          01 / The Philosophy
        </p>

        <h2 className="type-display max-w-6xl leading-[1.02]">
          {MANIFESTO_WORDS.map((word, idx) => (
            <span
              key={`${word.text}-${idx}`}
              data-manifesto-word
              className={
                word.accent
                  ? "font-maverick-black mr-[0.24em] inline-block text-primary"
                  : "mr-[0.24em] inline-block text-foreground"
              }
            >
              {word.text}
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
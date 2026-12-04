"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, RotateCcw } from "lucide-react";
import { INITIAL_DELIVERABLES, type DeliverableItem } from "@/data/desk-data";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

const STAGES: { key: DeliverableItem["stage"]; label: string }[] = [
  { key: "briefed", label: "Briefed" },
  { key: "filming", label: "Filming" },
  { key: "review", label: "Brand Review" },
  { key: "live", label: "Live" },
];

const NEXT_STAGE: Record<DeliverableItem["stage"], DeliverableItem["stage"]> = {
  briefed: "filming",
  filming: "review",
  review: "live",
  live: "briefed",
};

export function KanbanSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [items, setItems] = useState<DeliverableItem[]>(INITIAL_DELIVERABLES);

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      gsap.from("[data-kanban-col]", {
        x: 64,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 72%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const advanceItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, stage: NEXT_STAGE[item.stage] } : item)),
    );
  };

  return (
    <section id="kanban" ref={sectionRef} className="overflow-x-clip px-4 py-16 sm:px-10 sm:py-32 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-12 lg:flex-row lg:items-end">
          <div>
            <p className="mb-4 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
              06 / Deliverables Kanban
            </p>
            <h2 className="type-display text-foreground uppercase">
              BRIEF TO <span className="font-maverick-thin text-primary">LIVE.</span>
            </h2>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex">
            <p className="text-sm font-semibold text-muted-foreground">
              Click any card to advance its stage
            </p>
            <button
              type="button"
              onClick={() => setItems(INITIAL_DELIVERABLES)}
              aria-label="Reset Kanban board"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-soft text-foreground transition-colors hover:bg-surface-muted"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STAGES.map((stage) => {
            const stageItems = items.filter((item) => item.stage === stage.key);
            const isLiveLane = stage.key === "live";
            return (
              <div
                key={stage.key}
                data-kanban-col
                className={
                  isLiveLane
                    ? "flex min-h-[280px] flex-col rounded-[2rem] bg-surface-ink p-5 text-surface-ink-foreground"
                    : "flex min-h-[280px] flex-col rounded-[2rem] bg-surface-soft p-5 text-foreground"
                }
              >
                <div className="mb-5 flex items-center justify-between px-1">
                  <span className="text-sm font-black tracking-tight uppercase">{stage.label}</span>
                  <span
                    className={
                      isLiveLane
                        ? "font-maverick-black rounded-full bg-primary px-3 py-0.5 text-sm text-primary-foreground"
                        : "font-maverick-black rounded-full bg-background px-3 py-0.5 text-sm text-foreground"
                    }
                  >
                    {stageItems.length}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-3">
                  {stageItems.length === 0 ? (
                    <div
                      className={
                        isLiveLane
                          ? "flex flex-1 items-center justify-center rounded-3xl bg-background/5 p-6 text-xs font-semibold text-surface-ink-foreground/45"
                          : "flex flex-1 items-center justify-center rounded-3xl bg-background/60 p-6 text-xs font-semibold text-muted-foreground"
                      }
                    >
                      Clear lane
                    </div>
                  ) : (
                    stageItems.map((card) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => advanceItem(card.id)}
                        className={
                          isLiveLane
                            ? "group w-full rounded-[1.5rem] bg-background/12 p-5 text-left transition-transform duration-300 hover:-translate-y-1"
                            : "group w-full rounded-[1.5rem] bg-background p-5 text-left transition-transform duration-300 hover:-translate-y-1"
                        }
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
                            {card.brand}
                          </span>
                          <ArrowRight className="h-4 w-4 opacity-40 transition-transform group-hover:translate-x-1 group-hover:opacity-100" />
                        </div>
                        <p className="mt-2.5 text-base leading-snug font-bold">{card.title}</p>
                        <div className="mt-4 flex items-center justify-between text-xs font-semibold opacity-65">
                          <span>{card.format}</span>
                          <span>{card.due}</span>
                        </div>
                      </button>
                    ))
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
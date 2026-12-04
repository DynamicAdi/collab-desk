"use client";


import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check, Sparkles } from "lucide-react";
import { DASHBOARD_FEED, DASHBOARD_SNAPSHOTS, type DashboardRange } from "@/data/desk-data";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

type DashTab = "Overview" | "Deals" | "Automation";
const TABS: DashTab[] = ["Overview", "Deals", "Automation"];
const RANGES: DashboardRange[] = ["7D", "30D", "90D"];

export function DashboardPreviewSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<DashTab>("Overview");
  const [range, setRange] = useState<DashboardRange>("30D");
  const [autoDmLive, setAutoDmLive] = useState(true);
  const [autoCommentLive, setAutoCommentLive] = useState(true);
  const [approvedDeal, setApprovedDeal] = useState(false);

  const snapshot = DASHBOARD_SNAPSHOTS[range];

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      if (frameRef.current) {
        gsap.fromTo(
          frameRef.current,
          { y: 56, scale: 0.95, rotateX: 9, transformPerspective: 1200 },
          {
            y: 0,
            scale: 1,
            rotateX: 0,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 82%",
              end: "top 28%",
              scrub: 0.7,
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="dashboard" ref={sectionRef} className="overflow-x-clip px-4 py-20 sm:px-8 sm:py-32 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 grid grid-cols-1 gap-4 lg:mb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="mb-4 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
              04 / Live Desk Dashboard
            </p>
            <h2 className="type-display text-foreground uppercase">
              YOUR COMMAND <span className="font-maverick-black text-primary">CENTER.</span>
            </h2>
          </div>
          <p className="max-w-md text-base font-medium text-muted-foreground lg:col-span-4">
            Switch views, timeframes, and live automation rules right inside the dashboard preview.
          </p>
        </div>

        <div
          ref={frameRef}
          className="rounded-[2rem] bg-surface-ink p-4 text-surface-ink-foreground shadow-[0_32px_90px_rgb(0_0_0/0.16)] sm:rounded-[2.75rem] sm:p-8 lg:p-10"
        >
          {/* Responsive Dashboard Top Bar */}
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 pb-6 sm:flex sm:flex-wrap sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-sm font-black text-primary-foreground">
                MS
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-black tracking-tight sm:text-base">
                  Maya Studio Desk
                </p>
                <p className="truncate text-xs font-semibold text-surface-ink-foreground/60">
                  IG · YouTube · TikTok synced
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 rounded-full bg-background/10 p-1">
              {RANGES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={
                    range === r
                      ? "rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
                      : "rounded-full px-3 py-1.5 text-xs font-bold text-surface-ink-foreground/70 hover:text-surface-ink-foreground"
                  }
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive View Switcher */}
          <div className="mb-6 flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={
                  tab === t
                    ? "rounded-full bg-background px-5 py-2.5 text-xs font-bold text-foreground sm:text-sm"
                    : "rounded-full bg-background/10 px-5 py-2.5 text-xs font-bold text-surface-ink-foreground/80 transition-colors hover:bg-background/15 sm:text-sm"
                }
              >
                {t}
              </button>
            ))}
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: "Creator Revenue", value: snapshot.revenue, accent: true },
              { label: "Brand Pipeline", value: snapshot.deals, accent: false },
              { label: "Auto DM Leads", value: snapshot.dmLeads, accent: false },
              { label: "Cross-Platform Reach", value: snapshot.reach, accent: false },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className={
                  kpi.accent
                    ? "rounded-[1.5rem] bg-primary p-4 text-primary-foreground sm:rounded-[1.75rem] sm:p-6"
                    : "rounded-[1.5rem] bg-background/8 p-4 sm:rounded-[1.75rem] sm:p-6"
                }
              >
                <p className="text-[11px] font-bold tracking-[0.14em] uppercase opacity-75">
                  {kpi.label}
                </p>
                <p className="font-maverick-black mt-2.5 text-3xl leading-none tabular-nums sm:text-5xl">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          {/* Interactive Workspace Body */}
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left: Animated Velocity Chart */}
            <div className="rounded-[1.75rem] bg-background/7 p-5 sm:p-7 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
                    {tab === "Overview"
                      ? "Revenue & Reach Pulse"
                      : tab === "Deals"
                        ? "Brand Campaign Velocity"
                        : "Automated DM Throughput"}
                  </p>
                  <p className="mt-1 text-base font-bold sm:text-lg">
                    {range} Performance Snapshot
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-background/12 px-3 py-1.5 text-xs font-bold">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  Live
                </span>
              </div>

              <div className="mt-8 flex h-44 items-end gap-2.5 sm:h-52 sm:gap-4">
                {snapshot.bars.map((bar) => (
                  <div key={bar.label} className="flex flex-1 flex-col items-center gap-2.5">
                    <div className="flex h-36 w-full items-end sm:h-44">
                      <div
                        style={{ height: `${bar.value}%` }}
                        className={
                          bar.highlight
                            ? "w-full rounded-2xl bg-primary transition-all duration-500"
                            : "w-full rounded-2xl bg-background/25 transition-all duration-500 hover:bg-background/40"
                        }
                      />
                    </div>
                    <span className="text-[11px] font-bold text-surface-ink-foreground/65">
                      {bar.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Interactive Controls & Activity */}
            <div className="flex flex-col justify-between gap-3 rounded-[1.75rem] bg-background/7 p-5 sm:p-7 lg:col-span-5">
              {tab === "Automation" ? (
                <div className="space-y-3">
                  <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
                    Live Automation Switches
                  </p>
                  <button
                    type="button"
                    onClick={() => setAutoDmLive((v) => !v)}
                    className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-background/10 p-4 text-left transition-colors hover:bg-background/15"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">Auto DM Keyword &quot;LINK&quot;</p>
                      <p className="truncate text-xs text-surface-ink-foreground/65">
                        Instant creator reply in 0.4s
                      </p>
                    </div>
                    <span
                      className={
                        autoDmLive
                          ? "shrink-0 rounded-full bg-primary px-3.5 py-1 text-xs font-bold text-primary-foreground"
                          : "shrink-0 rounded-full bg-background/20 px-3.5 py-1 text-xs font-bold"
                      }
                    >
                      {autoDmLive ? "Active" : "Paused"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAutoCommentLive((v) => !v)}
                    className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-background/10 p-4 text-left transition-colors hover:bg-background/15"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">Golden-Hour Comment Replies</p>
                      <p className="truncate text-xs text-surface-ink-foreground/65">
                        Rotated replies on new Reels
                      </p>
                    </div>
                    <span
                      className={
                        autoCommentLive
                          ? "shrink-0 rounded-full bg-primary px-3.5 py-1 text-xs font-bold text-primary-foreground"
                          : "shrink-0 rounded-full bg-background/20 px-3.5 py-1 text-xs font-bold"
                      }
                    >
                      {autoCommentLive ? "Active" : "Paused"}
                    </span>
                  </button>
                </div>
              ) : tab === "Deals" ? (
                <div className="space-y-3">
                  <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
                    Pending Brand Approval
                  </p>
                  <div className="rounded-2xl bg-background/10 p-4">
                    <p className="text-xs font-bold text-primary">AURA LABS · $11,200</p>
                    <p className="mt-1 text-base font-bold">Winter Ritual 60s Reel + 3 Stories</p>
                    <p className="mt-1 text-xs text-surface-ink-foreground/65">
                      Usage rights: 30 days · Invoice auto-generates on approval
                    </p>
                    <button
                      type="button"
                      onClick={() => setApprovedDeal((v) => !v)}
                      className={
                        approvedDeal
                          ? "mt-4 inline-flex items-center gap-1.5 rounded-full bg-background px-4 py-2 text-xs font-bold text-foreground"
                          : "mt-4 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition-transform hover:scale-105"
                      }
                    >
                      {approvedDeal ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Approved & Invoice Queued</span>
                        </>
                      ) : (
                        <span>Mark Deal Approved</span>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
                    Live Desk Feed
                  </p>
                  {DASHBOARD_FEED.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-background/10 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold sm:text-sm">{item.title}</p>
                        <p className="truncate text-[11px] font-medium text-surface-ink-foreground/60">
                          {item.meta}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-background/12 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-primary uppercase">
                        {item.tag}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
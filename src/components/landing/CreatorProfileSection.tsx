"use client";


import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check, Copy, ArrowUpRight } from "lucide-react";
import { registerGsapPlugins } from "@/hooks/use-lenis-gsap";

type ProfileSurface = "light" | "ink" | "orange";

const SURFACE_STYLES: Record<ProfileSurface, { label: string; card: string; chip: string; muted: string }> = {
  light: {
    label: "Pure White",
    card: "bg-surface-soft text-foreground",
    chip: "bg-background text-foreground",
    muted: "text-muted-foreground",
  },
  ink: {
    label: "Obsidian Ink",
    card: "bg-surface-ink text-surface-ink-foreground",
    chip: "bg-background/12 text-surface-ink-foreground",
    muted: "text-surface-ink-foreground/70",
  },
  orange: {
    label: "Signal Orange",
    card: "bg-primary text-primary-foreground",
    chip: "bg-surface-ink text-surface-ink-foreground",
    muted: "text-primary-foreground/85",
  },
};

export function CreatorProfileSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [surface, setSurface] = useState<ProfileSurface>("ink");
  const [showReach, setShowReach] = useState(true);
  const [showViral, setShowViral] = useState(true);
  const [showBrands, setShowBrands] = useState(true);
  const [copied, setCopied] = useState(false);
  const [pitched, setPitched] = useState(false);

  const style = SURFACE_STYLES[surface];

  useEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      gsap.from("[data-profile-left]", {
        x: -44,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 72%", once: true },
      });
      gsap.from("[data-profile-right]", {
        x: 44,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 72%", once: true },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("https://collaborationdesk.io/maya").catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="profile" ref={sectionRef} className="overflow-x-clip px-4 py-20 sm:px-8 sm:py-32 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Left Interactive Customizer */}
          <div data-profile-left className="lg:col-span-5">
            <p className="mb-4 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
              08 / Live Creator Profile
            </p>
            <h2 className="type-display text-foreground uppercase">
              ONE LINK. <span className="font-maverick-black text-primary">FULL</span> PROOF.
            </h2>
            <p className="mt-5 text-base leading-relaxed font-medium text-muted-foreground sm:text-lg">
              Every influencer gets a live public profile synced straight from their desk—customize
              its finish and choose which proof blocks brands see first.
            </p>

            <div className="mt-8 space-y-5 rounded-[2rem] bg-surface-soft p-6">
              <div>
                <p className="mb-2.5 text-xs font-bold tracking-[0.16em] text-muted-foreground uppercase">
                  Profile Surface
                </p>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(SURFACE_STYLES) as ProfileSurface[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSurface(key)}
                      className={
                        surface === key
                          ? "rounded-full bg-surface-ink px-4 py-2 text-xs font-bold text-surface-ink-foreground"
                          : "rounded-full bg-background px-4 py-2 text-xs font-bold text-foreground hover:bg-surface-muted"
                      }
                    >
                      {SURFACE_STYLES[key].label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-bold tracking-[0.16em] text-muted-foreground uppercase">
                  Toggle Profile Blocks
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: "Cross-Platform Reach", active: showReach, toggle: () => setShowReach((v) => !v) },
                    { label: "Pinned Viral Clip", active: showViral, toggle: () => setShowViral((v) => !v) },
                    { label: "Worked-With Brands", active: showBrands, toggle: () => setShowBrands((v) => !v) },
                  ].map((mod) => (
                    <button
                      key={mod.label}
                      type="button"
                      onClick={mod.toggle}
                      className={
                        mod.active
                          ? "rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                          : "rounded-full bg-background px-4 py-2 text-xs font-bold text-muted-foreground"
                      }
                    >
                      {mod.active ? "✓ " : "+ "}
                      {mod.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Interactive Creator Profile Card */}
          <div data-profile-right className="lg:col-span-7">
            <div
              className={`rounded-[2.25rem] p-6 transition-colors duration-300 sm:rounded-[2.75rem] sm:p-10 ${style.card}`}
            >
              {/* Profile Header Row (grid + min-w-0 + shrink-0 for mobile safety) */}
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:flex-wrap sm:justify-between">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[1.25rem] bg-background text-lg font-black text-foreground">
                    MK
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-lg font-black tracking-tight sm:text-2xl">
                      Maya Kapoor
                    </p>
                    <p className={`truncate text-xs font-semibold sm:text-sm ${style.muted}`}>
                      @maya.studio · Tech, Design & Filmmaking
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${style.chip}`}
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? "Copied" : "Copy Link"}</span>
                </button>
              </div>

              {showReach ? (
                <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3">
                  {[
                    { platform: "Instagram", count: "420K" },
                    { platform: "YouTube", count: "310K" },
                    { platform: "TikTok", count: "680K" },
                  ].map((item) => (
                    <div key={item.platform} className={`rounded-2xl p-3.5 sm:p-5 ${style.chip}`}>
                      <p className="text-[10px] font-bold tracking-[0.14em] uppercase opacity-70">
                        {item.platform}
                      </p>
                      <p className="font-maverick-black mt-1.5 text-2xl leading-none sm:text-4xl">
                        {item.count}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}

              {showViral ? (
                <div className={`mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl p-4 sm:p-5 ${style.chip}`}>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold tracking-[0.16em] text-primary uppercase">
                      Pinned Breakout Reel
                    </p>
                    <p className="mt-1 truncate text-sm font-bold sm:text-base">
                      60-Second Studio Lighting Breakdown
                    </p>
                  </div>
                  <p className="font-maverick-black shrink-0 text-3xl leading-none sm:text-4xl">
                    4.8M
                  </p>
                </div>
              ) : null}

              {showBrands ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {["MONOLITH AUDIO", "AURA LABS", "SOLSTICE RUN", "NOMAD GEAR"].map((b) => (
                    <span
                      key={b}
                      className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold tracking-[0.1em] ${style.chip}`}
                    >
                      {b}
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 pt-2">
                <p className={`truncate text-xs font-bold sm:text-sm ${style.muted}`}>
                  collaborationdesk.io/maya · 6.8% avg engagement
                </p>
                <button
                  type="button"
                  onClick={() => setPitched((v) => !v)}
                  className={
                    surface === "orange"
                      ? "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface-ink px-5 py-2.5 text-xs font-bold text-surface-ink-foreground"
                      : "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground"
                  }
                >
                  <span>{pitched ? "Collab Sent ✓" : "Book Collab"}</span>
                  {!pitched ? <ArrowUpRight className="h-3.5 w-3.5" /> : null}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
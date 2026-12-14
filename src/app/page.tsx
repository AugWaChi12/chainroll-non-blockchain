import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { TOOLS } from "@/data/tools";
import { AdSlot } from "@/components/AdSlot";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 sm:py-16">
      {/* Editorial Hero */}
      <section className="grid grid-cols-1 items-end gap-8 border-b border-border pb-12 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-signal" />
            Browser-Local Darkroom · Zero Uploads
          </div>
          <h1 className="font-serif text-4xl leading-[1.06] tracking-tight text-fg sm:text-6xl">
            Analog film &amp; visual tools,{" "}
            <span className="italic text-muted">crafted for your browser.</span>
          </h1>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <p className="text-sm leading-relaxed text-muted">
            Grade 35mm film stocks, assemble contact strips, convert pixel art, slice panoramic Instagram carousels, and extract studio color palettes — instantly, privately, and free.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/film-filter/"
              className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 text-xs font-semibold text-accent-fg transition hover:opacity-85"
            >
              Open Film Filter <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/ig-carousel/"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-xs font-medium text-fg transition hover:border-fg/40"
            >
              IG Carousel Splitter
            </Link>
          </div>
        </div>
      </section>

      <AdSlot position="top" />

      {/* Editorial Index of Tools */}
      <section className="space-y-6" aria-label="Creative Tools">
        <div className="flex items-baseline justify-between">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted">
            01 — Studio Tools
          </h2>
          <span className="font-mono text-[11px] text-muted">
            {TOOLS.length} tools · Free
          </span>
        </div>

        <div className="divide-y divide-border border-y border-border">
          {TOOLS.map((tool, index) => (
            <Link
              key={tool.slug}
              href={`/${tool.slug}/`}
              className="group grid grid-cols-1 items-center gap-3 py-5 transition hover:bg-surface/60 sm:grid-cols-12 sm:px-3"
            >
              <div className="font-mono text-xs text-muted sm:col-span-1">
                {String(index + 1).padStart(2, "0")}
              </div>
              <div className="sm:col-span-4">
                <h3 className="font-serif text-2xl text-fg transition group-hover:translate-x-1">
                  {tool.name}
                </h3>
              </div>
              <p className="text-sm text-muted sm:col-span-5">{tool.tagline}</p>
              <div className="flex items-center justify-between sm:col-span-2 sm:justify-end sm:gap-3">
                <span className="font-mono text-[11px] text-muted">{tool.badge}</span>
                <ArrowUpRight className="h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Minimal Principles Strip */}
      <section className="grid grid-cols-1 gap-8 border-t border-border pt-10 sm:grid-cols-3">
        <div className="space-y-1.5">
          <div className="font-mono text-[11px] uppercase tracking-widest text-muted">
            Privacy
          </div>
          <h3 className="text-sm font-semibold text-fg">Photos never leave your device</h3>
          <p className="text-xs leading-relaxed text-muted">
            Every edit runs locally via HTML5 Canvas. No cloud queues, no server storage, no account required.
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="font-mono text-[11px] uppercase tracking-widest text-muted">
            Speed
          </div>
          <h3 className="text-sm font-semibold text-fg">Real-time darkroom feedback</h3>
          <p className="text-xs leading-relaxed text-muted">
            Drag to crop, dial in grain or palettes, compare original vs. edited, and export lossless files in milliseconds.
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="font-mono text-[11px] uppercase tracking-widest text-muted">
            Output
          </div>
          <h3 className="text-sm font-semibold text-fg">Clean, watermark-free exports</h3>
          <p className="text-xs leading-relaxed text-muted">
            Download full-resolution PNG, JPG, WebP, or ordered ZIP archives ready for Instagram, print, or design decks.
          </p>
        </div>
      </section>

      <AdSlot position="bottom" />
    </div>
  );
}

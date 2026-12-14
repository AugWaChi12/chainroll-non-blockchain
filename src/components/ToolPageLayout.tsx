import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getRelatedTools, type ToolDefinition } from "@/data/tools";
import { buildToolJsonLd } from "@/lib/seo";
import { AdSlot } from "@/components/AdSlot";

interface ToolPageLayoutProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export function ToolPageLayout({ tool, children }: ToolPageLayoutProps) {
  const related = getRelatedTools(tool);
  const schemas = buildToolJsonLd(tool);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-6 sm:px-6 sm:py-8">
      {schemas.map((schema, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      {/* Clean Minimal Studio Header */}
      <div className="flex flex-col justify-between gap-2 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <div className="font-mono text-[11px] uppercase tracking-widest text-muted">
            <Link href="/" className="hover:text-fg">
              chainroll.art
            </Link>{" "}
            / {tool.slug}
          </div>
          <h1 className="font-serif text-3xl tracking-tight text-fg sm:text-4xl">
            {tool.name}
          </h1>
          <p className="max-w-2xl text-sm text-muted">{tool.tagline}</p>
        </div>
        <div className="font-mono text-[11px] text-muted">
          100% LOCAL · NO WATERMARK
        </div>
      </div>

      <AdSlot position="top" />

      {/* Main Interactive Tool Workbench */}
      <section aria-label={`${tool.name} studio workbench`}>{children}</section>

      <AdSlot position="bottom" />

      {/* Editorial Guide & FAQ */}
      <section className="grid grid-cols-1 gap-8 border-t border-border pt-10 md:grid-cols-12">
        <div className="space-y-4 md:col-span-5">
          <h2 className="font-serif text-2xl text-fg">How it works</h2>
          <ol className="space-y-3 text-sm text-muted">
            {tool.howToSteps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="font-mono text-xs text-fg">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-3 md:col-span-7">
          <h2 className="font-serif text-2xl text-fg">Questions</h2>
          <div className="divide-y divide-border border-y border-border">
            {tool.faqs.map((faq, i) => (
              <details key={i} className="group py-3.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-fg">
                  <span>{faq.question}</span>
                  <span className="font-mono text-xs text-muted transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Related Tools */}
      <section className="space-y-4 border-t border-border pt-8">
        <div className="font-mono text-[11px] uppercase tracking-widest text-muted">
          Continue in the studio
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {related.map((item) => (
            <Link
              key={item.slug}
              href={`/${item.slug}/`}
              className="group flex flex-col justify-between rounded-lg border border-border bg-surface p-4 transition hover:border-fg/40"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-muted">/{item.slug}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg" />
                </div>
                <h3 className="text-sm font-semibold text-fg">{item.name}</h3>
                <p className="text-xs leading-relaxed text-muted">{item.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

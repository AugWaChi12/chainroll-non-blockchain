import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Terms of Service | chainroll.art",
  description: "Terms of Service for using chainroll.art browser-based creative image tools.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-fg">Terms of Service</h1>
      <p className="text-xs text-muted">Last updated: December 14, 2026</p>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-fg">1. Free Use & Ownership</h2>
        <p className="text-sm leading-relaxed text-muted">
          chainroll.art provides free browser-based creative tools. You retain 100% ownership and copyright over all images you load into the tools and all files you export.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-fg">2. Acceptable Use</h2>
        <p className="text-sm leading-relaxed text-muted">
          You agree not to abuse, scrape, or disrupt the availability of the website. You are solely responsible for ensuring you have the legal right to edit and distribute any images you process.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-fg">3. Disclaimer of Warranty</h2>
        <p className="text-sm leading-relaxed text-muted">
          The tools are provided &ldquo;as is&rdquo; without warranties of any kind. Always keep backups of your original high-resolution photos.
        </p>
      </section>
    </article>
  );
}

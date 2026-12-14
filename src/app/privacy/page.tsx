import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Privacy Policy | chainroll.art",
  description: "Privacy Policy for chainroll.art — 100% client-side image processing with zero photo uploads.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-fg">Privacy Policy</h1>
      <p className="text-xs text-muted">Last updated: December 14, 2026</p>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-fg">1. Zero Server Image Uploads</h2>
        <p className="text-sm leading-relaxed text-muted">
          All photo filters, film strips, pixel art conversions, carousel splits, and color extractions on chainroll.art run strictly inside your browser using HTML5 Canvas. Your images are never uploaded, transmitted, stored, or viewed by our servers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-fg">2. Local Preferences</h2>
        <p className="text-sm leading-relaxed text-muted">
          We store only minimal UI preferences (such as your Dark/Light theme choice) in your browser&apos;s <code>localStorage</code>.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-fg">3. Advertising & Cookies (Google AdSense)</h2>
        <p className="text-sm leading-relaxed text-muted">
          To keep chainroll.art free for everyone, we may display third-party advertisements served by Google AdSense. Google and its partners may use cookies to serve ads based on your prior visits to this website or other websites. You may opt out of personalized advertising by visiting{" "}
          <a
            href="https://www.google.com/settings/ads"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline"
          >
            Google Ads Settings
          </a>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-fg">4. Contact</h2>
        <p className="text-sm leading-relaxed text-muted">
          If you have any questions about this Privacy Policy, please reach out via our Contact page.
        </p>
      </section>
    </article>
  );
}

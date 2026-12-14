import type { Metadata } from "next";
import React from "react";
import { Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact | chainroll.art",
  description: "Contact the chainroll.art team for feedback, tool suggestions, or bug reports.",
};

export default function ContactPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-fg">Contact</h1>
      <p className="text-sm leading-relaxed text-muted">
        Have a feature idea, a film stock preset request, or spotted a bug on chainroll.art? We&apos;d love to hear from you.
      </p>
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-2 text-accent">
          <Mail className="h-5 w-5" />
        </span>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">
            Email
          </div>
          <a
            href="mailto:hello@chainroll.art"
            className="text-sm font-bold text-fg hover:text-accent"
          >
            hello@chainroll.art
          </a>
        </div>
      </div>
    </article>
  );
}

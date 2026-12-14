import React from "react";
import Link from "next/link";
import { TOOLS } from "@/data/tools";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-bg">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-4 sm:px-6">
        <div className="space-y-3 sm:col-span-2">
          <Link href="/" className="inline-flex items-baseline gap-1 text-fg">
            <span className="inline-block h-2 w-2 -translate-y-0.5 rounded-full bg-signal" />
            <span className="text-[15px] font-semibold tracking-tight">chainroll</span>
            <span className="font-mono text-xs text-muted">.art</span>
          </Link>
          <p className="max-w-sm text-xs leading-relaxed text-muted">
            Browser-local 35mm film & creative image tools. Every filter, strip, slice, and palette runs inside your device — zero uploads, zero watermarks.
          </p>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-mono text-[11px] uppercase tracking-widest text-muted">
            Tools
          </h3>
          <ul className="space-y-2 text-xs">
            {TOOLS.map((tool) => (
              <li key={tool.slug}>
                <Link href={`/${tool.slug}/`} className="text-muted transition hover:text-fg">
                  {tool.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-mono text-[11px] uppercase tracking-widest text-muted">
            Studio
          </h3>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/about/" className="text-muted transition hover:text-fg">
                About
              </Link>
            </li>
            <li>
              <Link href="/privacy/" className="text-muted transition hover:text-fg">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms/" className="text-muted transition hover:text-fg">
                Terms
              </Link>
            </li>
            <li>
              <Link href="/contact/" className="text-muted transition hover:text-fg">
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border px-4 py-4 text-center font-mono text-[11px] text-muted">
        © {new Date().getFullYear()} chainroll.art · Processed 100% locally in your browser
      </div>
    </footer>
  );
}

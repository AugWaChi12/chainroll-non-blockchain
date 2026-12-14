"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { TOOLS } from "@/data/tools";
import { useTheme } from "@/components/ThemeProvider";

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-baseline gap-1 text-fg transition hover:opacity-80"
        >
          <span className="inline-block h-2 w-2 -translate-y-0.5 rounded-full bg-signal" />
          <span className="font-sans text-[15px] font-semibold tracking-tight">
            chainroll
          </span>
          <span className="font-mono text-xs text-muted">.art</span>
        </Link>

        <nav className="hidden h-full items-center gap-4 lg:flex" aria-label="Primary">
          {TOOLS.map((tool) => {
            const active = pathname === `/${tool.slug}/` || pathname === `/${tool.slug}`;
            return (
              <Link
                key={tool.slug}
                href={`/${tool.slug}/`}
                className={`relative flex h-full items-center whitespace-nowrap text-[13px] font-medium transition ${
                  active ? "text-fg" : "text-muted hover:text-fg"
                }`}
              >
                {tool.shortTitle}
                {active && (
                  <span className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-fg" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[11px] text-muted xl:inline">
            LOCAL · NO UPLOAD
          </span>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark or light theme"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-surface text-fg transition hover:bg-surface-2"
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-surface text-fg lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-surface px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {TOOLS.map((tool) => {
              const active = pathname === `/${tool.slug}/` || pathname === `/${tool.slug}`;
              return (
                <Link
                  key={tool.slug}
                  href={`/${tool.slug}/`}
                  onClick={() => setOpen(false)}
                  className={`rounded-md px-3 py-2 text-sm ${
                    active ? "bg-surface-2 font-semibold text-fg" : "text-muted hover:text-fg"
                  }`}
                >
                  {tool.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}

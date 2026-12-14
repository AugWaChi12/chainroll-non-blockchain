"use client";

import React, { useEffect } from "react";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

interface AdSlotProps {
  position: "top" | "bottom";
}

export function AdSlot({ position }: AdSlotProps) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const slot =
    position === "top"
      ? process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP
      : process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM;

  useEffect(() => {
    if (!client || !slot) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script not yet loaded or blocked by browser extension
    }
  }, [client, slot]);

  if (!client || !slot) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`mx-auto flex w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-2/60 ${
        position === "top" ? "min-h-[90px]" : "min-h-[250px]"
      }`}
    >
      <ins
        className="adsbygoogle block w-full"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}

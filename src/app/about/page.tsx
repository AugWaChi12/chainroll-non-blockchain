import type { Metadata } from "next";
import React from "react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About | chainroll.art",
  description: "Learn about chainroll.art — free, 100% browser-local 35mm film and creative image tools.",
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-fg">About chainroll.art</h1>
      <p className="text-sm leading-relaxed text-muted">
        <strong>chainroll.art</strong> is a collection of fast, free, privacy-first image and 35mm film art tools built for photographers, designers, and social creators.
      </p>
      <p className="text-sm leading-relaxed text-muted">
        Unlike traditional online photo editors that upload your camera roll to remote servers, every tool on chainroll.art runs <strong>100% locally inside your web browser</strong> using HTML5 Canvas. That means instant previews, zero server queues, and complete privacy for your personal photos.
      </p>
      <div className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="mb-2 text-base font-bold text-fg">What you can create here</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted">
          <li>35mm analog film color grading with Kodak Portra, Fuji Superia, Cinestill 800T, and Ilford HP5 presets</li>
          <li>Authentic 35mm film strips and contact sheets with sprocket holes and quartz date stamps</li>
          <li>8-bit retro pixel art with GameBoy and Cyberpunk palettes plus Floyd-Steinberg dithering</li>
          <li>Seamless Instagram panoramic carousel splits exported as an ordered ZIP archive</li>
          <li>Dominant 6-color palettes with HEX, RGB, Tailwind CSS snippets, and Studio Palette Cards</li>
        </ul>
      </div>
      <p className="text-sm text-muted">
        Ready to create?{" "}
        <Link href="/" className="font-semibold text-accent underline">
          Explore all tools
        </Link>
        .
      </p>
    </article>
  );
}

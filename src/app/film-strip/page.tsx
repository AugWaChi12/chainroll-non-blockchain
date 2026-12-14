import React from "react";
import { getToolBySlug } from "@/data/tools";
import { buildToolMetadata } from "@/lib/seo";
import { ToolPageLayout } from "@/components/ToolPageLayout";
import { FilmStripTool } from "@/components/tools/FilmStripTool";

const tool = getToolBySlug("film-strip")!;
export const metadata = buildToolMetadata(tool);

export default function FilmStripPage() {
  return (
    <ToolPageLayout tool={tool}>
      <FilmStripTool />
    </ToolPageLayout>
  );
}

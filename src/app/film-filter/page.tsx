import React from "react";
import { getToolBySlug } from "@/data/tools";
import { buildToolMetadata } from "@/lib/seo";
import { ToolPageLayout } from "@/components/ToolPageLayout";
import { FilmFilterTool } from "@/components/tools/FilmFilterTool";

const tool = getToolBySlug("film-filter")!;
export const metadata = buildToolMetadata(tool);

export default function FilmFilterPage() {
  return (
    <ToolPageLayout tool={tool}>
      <FilmFilterTool />
    </ToolPageLayout>
  );
}

import React from "react";
import { getToolBySlug } from "@/data/tools";
import { buildToolMetadata } from "@/lib/seo";
import { ToolPageLayout } from "@/components/ToolPageLayout";
import { HalftoneTool } from "@/components/tools/HalftoneTool";

const tool = getToolBySlug("halftone-maker")!;
export const metadata = buildToolMetadata(tool);

export default function HalftoneMakerPage() {
  return (
    <ToolPageLayout tool={tool}>
      <HalftoneTool />
    </ToolPageLayout>
  );
}

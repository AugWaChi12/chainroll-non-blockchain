import React from "react";
import { getToolBySlug } from "@/data/tools";
import { buildToolMetadata } from "@/lib/seo";
import { ToolPageLayout } from "@/components/ToolPageLayout";
import { IgCarouselTool } from "@/components/tools/IgCarouselTool";

const tool = getToolBySlug("ig-carousel")!;
export const metadata = buildToolMetadata(tool);

export default function IgCarouselPage() {
  return (
    <ToolPageLayout tool={tool}>
      <IgCarouselTool />
    </ToolPageLayout>
  );
}

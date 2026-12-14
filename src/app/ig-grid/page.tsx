import React from "react";
import { getToolBySlug } from "@/data/tools";
import { buildToolMetadata } from "@/lib/seo";
import { ToolPageLayout } from "@/components/ToolPageLayout";
import { IgGridTool } from "@/components/tools/IgGridTool";

const tool = getToolBySlug("ig-grid")!;
export const metadata = buildToolMetadata(tool);

export default function IgGridPage() {
  return (
    <ToolPageLayout tool={tool}>
      <IgGridTool />
    </ToolPageLayout>
  );
}

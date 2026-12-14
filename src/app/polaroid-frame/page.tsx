import React from "react";
import { getToolBySlug } from "@/data/tools";
import { buildToolMetadata } from "@/lib/seo";
import { ToolPageLayout } from "@/components/ToolPageLayout";
import { PolaroidFrameTool } from "@/components/tools/PolaroidFrameTool";

const tool = getToolBySlug("polaroid-frame")!;
export const metadata = buildToolMetadata(tool);

export default function PolaroidFramePage() {
  return (
    <ToolPageLayout tool={tool}>
      <PolaroidFrameTool />
    </ToolPageLayout>
  );
}

import React from "react";
import { getToolBySlug } from "@/data/tools";
import { buildToolMetadata } from "@/lib/seo";
import { ToolPageLayout } from "@/components/ToolPageLayout";
import { PixelArtTool } from "@/components/tools/PixelArtTool";

const tool = getToolBySlug("pixel-art")!;
export const metadata = buildToolMetadata(tool);

export default function PixelArtPage() {
  return (
    <ToolPageLayout tool={tool}>
      <PixelArtTool />
    </ToolPageLayout>
  );
}

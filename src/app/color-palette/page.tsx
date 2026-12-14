import React from "react";
import { getToolBySlug } from "@/data/tools";
import { buildToolMetadata } from "@/lib/seo";
import { ToolPageLayout } from "@/components/ToolPageLayout";
import { ColorPaletteTool } from "@/components/tools/ColorPaletteTool";

const tool = getToolBySlug("color-palette")!;
export const metadata = buildToolMetadata(tool);

export default function ColorPalettePage() {
  return (
    <ToolPageLayout tool={tool}>
      <ColorPaletteTool />
    </ToolPageLayout>
  );
}

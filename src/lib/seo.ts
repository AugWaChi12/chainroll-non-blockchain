import type { Metadata } from "next";
import { SITE_NAME, SITE_URL, type ToolDefinition } from "@/data/tools";

export function buildToolMetadata(tool: ToolDefinition): Metadata {
  const url = `${SITE_URL}/${tool.slug}/`;
  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    keywords: tool.keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: tool.seoTitle,
      description: tool.seoDescription,
      url,
      siteName: SITE_NAME,
      type: "website",
      images: [{ url: "/og-image.jpg", width: 1200, height: 675, alt: `${tool.name} — ${SITE_NAME}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: tool.seoTitle,
      description: tool.seoDescription,
      images: ["/og-image.jpg"],
    },
  };
}

export function buildToolJsonLd(tool: ToolDefinition) {
  const url = `${SITE_URL}/${tool.slug}/`;
  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${tool.name} — ${SITE_NAME}`,
    url,
    description: tool.seoDescription,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: tool.features,
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: tool.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return [webAppSchema, faqSchema];
}

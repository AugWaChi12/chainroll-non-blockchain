export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: string;
  name: string;
  shortTitle: string;
  badge: string;
  tagline: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  howToSteps: string[];
  features: string[];
  faqs: ToolFaq[];
  relatedSlugs: string[];
}

export const SITE_URL = "https://chainroll.art";
export const SITE_NAME = "chainroll.art";

export const TOOLS: ToolDefinition[] = [
  {
    slug: "film-filter",
    name: "35mm Film & Grain Filter",
    shortTitle: "Film Filter",
    badge: "35mm LUTs",
    tagline: "Apply authentic Kodak Portra, Fuji Superia, Cinestill 800T, and Ilford HP5 film color science with organic grain.",
    description:
      "Turn digital photos into nostalgic 35mm analog prints right in your browser. Fine-tune film grain, warmth, matte fade, contrast, and radial vignette with zero server uploads.",
    seoTitle: "Free 35mm Film & Grain Photo Filter Online (Kodak Portra, Fuji, B&W) | chainroll.art",
    seoDescription:
      "Add authentic 35mm analog film tones and organic grain to your photos online for free. Supports Kodak Portra 400, Fuji Superia, Cinestill 800T, and Ilford HP5 B&W — 100% private in your browser.",
    keywords: [
      "35mm film filter online",
      "kodak portra 400 filter",
      "add film grain online free",
      "fuji superia lut online",
      "cinestill 800t filter",
      "analog photo editor browser",
    ],
    howToSteps: [
      "Drop or select any JPG, PNG, or WebP photo — or test immediately with our built-in sample photo.",
      "Pick a classic 35mm film stock preset (Kodak Portra 400, Fuji Superia, Cinestill 800T, or Ilford HP5).",
      "Adjust Grain, Warmth, Contrast, Matte Fade, and Vignette sliders while holding Compare to check the original.",
      "Download your finished image in PNG, JPG, or WebP at full resolution — nothing is ever uploaded.",
    ],
    features: [
      "Four calibrated 35mm analog film emulations including tungsten halation and monochrome",
      "Real-time procedural film grain and radial optical vignette",
      "Press-and-hold Before/After comparison directly on the canvas",
      "100% client-side HTML5 Canvas processing — works offline once loaded",
    ],
    faqs: [
      {
        question: "Are my photos uploaded to a server when using the 35mm Film Filter?",
        answer:
          "No. Every pixel is processed locally inside your browser using HTML5 Canvas. Your photos never leave your device.",
      },
      {
        question: "Which 35mm film stocks are included?",
        answer:
          "You can choose from Kodak Portra 400 (warm, creamy highlights), Fuji Superia 400 (cool emerald shadows), Cinestill 800T (tungsten night tones with warm halation), and Ilford HP5 (classic punchy black & white).",
      },
      {
        question: "Does chainroll.art add a watermark to exported photos?",
        answer:
          "Never. All PNG, JPG, and WebP downloads are completely watermark-free and free to use for personal or social posts.",
      },
      {
        question: "Can I use this film filter on iPhone or Android?",
        answer:
          "Yes. The editor is mobile-first and runs smoothly in Safari, Chrome, and modern mobile browsers without installing an app.",
      },
    ],
    relatedSlugs: ["film-strip", "color-palette", "ig-carousel"],
  },
  {
    slug: "film-strip",
    name: "35mm Film Strip & Contact Sheet Maker",
    shortTitle: "Film Strip",
    badge: "3–6 Frames",
    tagline: "Arrange 3 to 6 photos into an authentic 35mm film strip with sprocket holes, edge codes, and retro date stamps.",
    description:
      "Create aesthetic 35mm film strips and photo dumps for Instagram Stories, TikTok, or prints. Customize vertical or horizontal layouts, edge markings, quartz date stamps, and film color presets.",
    seoTitle: "Free 35mm Film Strip & Contact Sheet Maker Online | chainroll.art",
    seoDescription:
      "Combine 3 to 6 photos into a realistic 35mm film strip with sprocket holes, film edge text, and orange date stamps. Free, instant, and 100% private in your browser.",
    keywords: [
      "35mm film strip maker",
      "film contact sheet generator online",
      "photo strip frame instagram story",
      "analog film border maker free",
      "retro date stamp photo strip",
    ],
    howToSteps: [
      "Upload 3 to 6 photos at once (or click Load Sample Roll to preview immediately).",
      "Choose Vertical (ideal for Instagram Stories & Reels) or Horizontal film strip orientation.",
      "Customize the film stock edge text, toggle the classic orange quartz date stamp, and pick an optional film tone.",
      "Export your high-resolution film strip as a crisp PNG or JPG ready to post.",
    ],
    features: [
      "Authentic rounded 35mm sprocket holes and amber film-stock edge numbering",
      "Vertical (9:16 Story-friendly) and Horizontal contact strip layouts",
      "Optional retro orange quartz date stamp and custom edge label",
      "Consistent film-tone grading across all frames in one click",
    ],
    faqs: [
      {
        question: "How many photos can I put in a single film strip?",
        answer:
          "You can combine between 3 and 6 photos in one strip. If you upload fewer, you can also fill extra frames with sample or duplicate shots.",
      },
      {
        question: "What layout works best for Instagram Stories?",
        answer:
          "Select the Vertical layout for Instagram Stories, TikTok, or Pinterest. Choose Horizontal for banners, blog headers, or widescreen photo dumps.",
      },
      {
        question: "Can I customize the text printed on the film border?",
        answer:
          "Yes. You can edit the film stock label (e.g., CHAINROLL 400 or your trip name) and customize or hide the retro date stamp.",
      },
      {
        question: "Is my camera roll uploaded anywhere?",
        answer:
          "No. All compositing happens strictly inside your browser memory with zero server uploads.",
      },
    ],
    relatedSlugs: ["film-filter", "ig-carousel", "color-palette"],
  },
  {
    slug: "pixel-art",
    name: "Pixel Art & Dither Converter",
    shortTitle: "Pixel Art",
    badge: "8-Bit & Dither",
    tagline: "Convert any photo into crisp 8-bit pixel art with retro palettes and Floyd-Steinberg dithering.",
    description:
      "Transform portraits, landscapes, or game assets into authentic retro pixel art directly in your browser. Choose pixel block size, quantize to GameBoy, Retro 8-bit, or Cyberpunk palettes, and toggle error-diffusion dithering.",
    seoTitle: "Free Image to Pixel Art & Dither Converter Online (8-Bit, GameBoy) | chainroll.art",
    seoDescription:
      "Turn any image into crisp 8-bit pixel art online for free. Supports custom pixel size, GameBoy 4-color, Retro 8-bit, Cyberpunk palettes, and Floyd-Steinberg dithering — 100% browser-local.",
    keywords: [
      "image to pixel art converter",
      "pixel art generator online free",
      "gameboy photo filter online",
      "floyd steinberg dithering tool",
      "8-bit image converter browser",
    ],
    howToSteps: [
      "Upload any image or try the built-in sample cityscape.",
      "Drag the Pixel Block Size slider from fine 16-bit detail to chunky 8-bit blocks.",
      "Select a color palette (Original, GameBoy 4-Color, Retro 8-Bit, or Cyberpunk) and toggle Floyd-Steinberg Dithering.",
      "Export a sharp, nearest-neighbor PNG with zero blurry compression artifacts.",
    ],
    features: [
      "True nearest-neighbor pixel scaling for razor-sharp retro edges",
      "Curated color palettes: Original, Classic GameBoy, Retro 8-Bit, and Cyberpunk Neon",
      "Authentic Floyd-Steinberg error-diffusion dithering for smooth retro gradients",
      "Instant Before/After toggle and lossless PNG export",
    ],
    faqs: [
      {
        question: "What does Floyd-Steinberg dithering do in pixel art?",
        answer:
          "Dithering distributes color quantization error to neighboring pixels, creating classic checkerboard shading patterns that simulate extra tones within limited retro palettes like GameBoy.",
      },
      {
        question: "Why should I download pixel art as PNG instead of JPG?",
        answer:
          "PNG is lossless and preserves razor-sharp pixel edges, whereas JPG compression introduces blur around hard pixel boundaries.",
      },
      {
        question: "Can I use converted pixel art in indie games or avatars?",
        answer:
          "Yes. You retain full rights to your own uploaded images and exported pixel art assets.",
      },
      {
        question: "Does this tool work offline or without an account?",
        answer:
          "Yes. No signup is required and all pixel quantization runs directly in your browser.",
      },
    ],
    relatedSlugs: ["color-palette", "film-filter", "film-strip"],
  },
  {
    slug: "ig-carousel",
    name: "IG Seamless Carousel Splitter",
    shortTitle: "IG Carousel",
    badge: "ZIP Export",
    tagline: "Slice wide panoramic photos into 2–10 seamless Instagram carousel slides and download all as a ZIP.",
    description:
      "Create swipeable panoramic Instagram carousels without Photoshop. Split any wide photo into exact 4:5 portrait (1080×1350) or 1:1 square (1080×1080) slides, preview the swipe grid, and download everything in one ZIP.",
    seoTitle: "Free Instagram Seamless Carousel Splitter Online (4:5 & 1:1 ZIP) | chainroll.art",
    seoDescription:
      "Split panoramic photos into 2 to 10 seamless Instagram carousel slides online for free. Supports 4:5 portrait and 1:1 square ratios with one-click ZIP download — 100% private.",
    keywords: [
      "instagram carousel splitter online",
      "seamless panorama split instagram",
      "split photo for instagram swipe",
      "4:5 instagram grid cutter free",
      "pano crop instagram zip",
    ],
    howToSteps: [
      "Upload a wide or panoramic image (or use the built-in sample photo).",
      "Choose the number of slides (2 to 10) and target Instagram aspect ratio (4:5 Portrait or 1:1 Square).",
      "Inspect the live grid cut lines and individual slide previews below.",
      "Click Download All Slides (ZIP) or download any single slide individually.",
    ],
    features: [
      "Pixel-accurate slicing at Instagram native 1080×1350 (4:5) or 1080×1080 (1:1)",
      "Live cut-line overlay + scrollable slide-by-slide preview",
      "One-click ZIP archive export powered by client-side JSZip",
      "Zero compression surprises — crisp PNG or high-quality JPG output",
    ],
    faqs: [
      {
        question: "Should I choose 4:5 Portrait or 1:1 Square for Instagram carousels?",
        answer:
          "4:5 Portrait (1080×1350) occupies more vertical screen space in the Instagram feed and typically earns higher engagement, while 1:1 Square (1080×1080) is great for ultra-wide panoramas.",
      },
      {
        question: "How are the slides named inside the ZIP file?",
        answer:
          "Slides are numbered sequentially (slide-01.png, slide-02.png, etc.) so you can select them in exact order when posting to Instagram.",
      },
      {
        question: "Can I download just one slide instead of the whole ZIP?",
        answer:
          "Yes. Every slide preview card has its own individual download button in addition to the Download All (ZIP) button.",
      },
      {
        question: "Is there a file size limit or server upload?",
        answer:
          "No server upload occurs at all — your browser slices and zips the image locally in seconds.",
      },
    ],
    relatedSlugs: ["film-strip", "film-filter", "color-palette"],
  },
  {
    slug: "color-palette",
    name: "Image Color Palette Extractor",
    shortTitle: "Color Palette",
    badge: "HEX & Tailwind",
    tagline: "Extract 6 dominant colors from any photo, copy HEX/RGB/Tailwind CSS codes, and export a studio palette card.",
    description:
      "Pull harmonious color palettes directly from photography, film stills, or illustrations. Copy individual HEX or RGB values in one click, export a ready-to-paste Tailwind CSS theme snippet, or download a shareable Palette Card PNG.",
    seoTitle: "Free Image Color Palette Extractor Online (HEX, RGB, Tailwind Card) | chainroll.art",
    seoDescription:
      "Extract 6 dominant colors from any image online for free. Copy HEX, RGB, and Tailwind CSS codes in one click or download a studio palette card PNG — 100% browser-local.",
    keywords: [
      "image color palette extractor",
      "extract hex colors from photo online",
      "photo to tailwind color palette",
      "color palette card generator",
      "dominant color picker from image",
    ],
    howToSteps: [
      "Drop any photo, movie frame, or artwork — or inspect the built-in sample sunset.",
      "View the 6 extracted dominant colors sorted by visual prominence.",
      "Click any swatch to copy its HEX code, or copy the full RGB / Tailwind CSS variable block in one click.",
      "Download a clean Studio Palette Card PNG pairing your photo with its labeled color swatches.",
    ],
    features: [
      "Smart perceptual clustering that avoids near-duplicate muddy shades",
      "One-click copy for HEX, RGB, and Tailwind CSS v4 @theme variables",
      "Downloadable high-resolution Studio Palette Card PNG for moodboards & IG",
      "100% local processing — fast, free, and private",
    ],
    faqs: [
      {
        question: "How are the 6 dominant colors selected from my image?",
        answer:
          "Our client-side engine samples the image into quantized color buckets, ranks them by visual prominence, and enforces minimum perceptual color distance so you get 6 distinct, usable colors.",
      },
      {
        question: "Can I paste the extracted colors directly into Tailwind CSS?",
        answer:
          "Yes. Click Copy Tailwind CSS to grab a ready-to-use @theme block with --color-palette-1 through --color-palette-6.",
      },
      {
        question: "What is included in the downloadable Palette Card PNG?",
        answer:
          "The Palette Card combines your cropped photo with clean, evenly spaced color swatches and crisp HEX labels — ideal for design moodboards, brand decks, or sharing on Instagram.",
      },
      {
        question: "Are my design files or photos stored on chainroll.art?",
        answer:
          "Never. All color sampling and card rendering happen locally inside your browser.",
      },
    ],
    relatedSlugs: ["film-filter", "pixel-art", "polaroid-frame"],
  },
  {
    slug: "polaroid-frame",
    name: "Polaroid & Instax Frame Maker",
    shortTitle: "Polaroid",
    badge: "Instax & 600",
    tagline: "Frame any photo in a tactile Polaroid 600 or Instax Mini print with custom captions, dates, and analog film tones.",
    description:
      "Turn digital shots into classic instant film prints right in your browser. Choose Polaroid 600 Square or Instax Mini ratios, add a handwritten-style caption and date, apply paper grain, and save directly to Photos.",
    seoTitle: "Free Polaroid & Instax Frame Maker Online (Custom Caption & Date) | chainroll.art",
    seoDescription:
      "Add realistic Polaroid 600 and Instax Mini frames to your photos online for free. Customize captions, dates, paper tones, and analog film filters — 100% private in your browser.",
    keywords: [
      "polaroid frame maker online free",
      "instax mini photo frame generator",
      "add polaroid border to photo",
      "instant film frame with caption",
      "vintage polaroid photo editor browser",
    ],
    howToSteps: [
      "Upload any photo from your camera roll (or test immediately with the built-in sample).",
      "Choose Classic Polaroid 600 (1:1 square photo) or Instax Mini (vertical instant print) and pick a paper shade.",
      "Type a short caption or date for the bottom chin and optionally apply a 35mm film color preset.",
      "Export a crisp, watermark-free PNG or save straight to your phone Photos.",
    ],
    features: [
      "Authentic Polaroid 600 and Instax Mini frame proportions with subtle inner shadow",
      "Warm archival paper, pure white, or matte darkroom black frame options",
      "Custom bottom caption and date stamp typography",
      "Optional Kodak Portra, Fuji Superia, Cinestill 800T, or Ilford HP5 film tones",
    ],
    faqs: [
      {
        question: "What is the difference between Polaroid 600 and Instax Mini frames?",
        answer:
          "Polaroid 600 frames hold a classic 1:1 square image with a wide bottom chin, while Instax Mini frames use a taller vertical portrait window suited for phone photos.",
      },
      {
        question: "Can I add text or a date to the bottom of the Polaroid?",
        answer:
          "Yes. Type any memory, location, or date into the Caption and Date fields and it renders immediately on the frame border.",
      },
      {
        question: "Are my photos uploaded to a server?",
        answer:
          "No. Everything is composited locally inside your browser using HTML5 Canvas.",
      },
      {
        question: "Can I save the Polaroid directly to iPhone or Android Photos?",
        answer:
          "Yes. On mobile devices, tap Save to Photos to open your native Share Sheet and save straight to your camera roll.",
      },
    ],
    relatedSlugs: ["film-strip", "film-filter", "ig-grid"],
  },
  {
    slug: "ig-grid",
    name: "Instagram 3×3 Profile Grid Splitter",
    shortTitle: "IG Grid",
    badge: "3×3 & ZIP",
    tagline: "Slice one photo into a 3×1, 3×2, or 3×3 Instagram profile grid with numbered posting order and one-click export.",
    description:
      "Turn a centerpiece photo into a giant multi-tile banner on your Instagram profile grid. Choose 3×1, 3×2, or 3×3 layouts, see exact posting order (bottom-right to top-left), and save all tiles to Photos or ZIP.",
    seoTitle: "Free Instagram 3x3 Grid Splitter Online (9-Square Photo Cutter) | chainroll.art",
    seoDescription:
      "Split any photo into a 3x1, 3x2, or 3x3 Instagram profile grid online for free. Includes numbered posting order and one-click ZIP or Save to Photos export — 100% private.",
    keywords: [
      "instagram 3x3 grid maker",
      "split photo into 9 squares instagram",
      "instagram profile grid cutter online",
      "3x2 photo grid splitter free",
      "giant square instagram maker",
    ],
    howToSteps: [
      "Upload any photo you want to span across your Instagram profile grid.",
      "Select 3×1 (3 tiles), 3×2 (6 tiles), or 3×3 (9 tiles) and inspect the live grid cut lines.",
      "Follow the numbered posting guide (post Tile 1 first — bottom-right — through the last tile so Instagram aligns the grid).",
      "Save all tiles directly to Photos on mobile or download a numbered ZIP archive on desktop.",
    ],
    features: [
      "Supports 3×1, 3×2, and 3×3 high-resolution 1080×1080 Instagram profile tiles",
      "Clear posting-order badges so you never upload tiles backwards",
      "One-click Save All to Photos on mobile or ordered ZIP download on desktop",
      "100% browser-local slicing with zero watermarks",
    ],
    faqs: [
      {
        question: "In what order should I post the grid tiles on Instagram?",
        answer:
          "Instagram places your newest post at the top-left of your profile grid. Always upload starting from Post #1 (bottom-right tile) up to the last tile (top-left) so the completed picture aligns cleanly.",
      },
      {
        question: "What resolution are the exported grid tiles?",
        answer:
          "Every tile is exported at 1080×1080 pixels (Instagram native square resolution) for crisp profile rendering.",
      },
      {
        question: "Can I download just one tile if I need to repost it?",
        answer:
          "Yes. Every tile in the preview grid has its own individual download button.",
      },
      {
        question: "Does chainroll.art store my photos?",
        answer:
          "Never. All slicing and ZIP packaging happen locally in your browser.",
      },
    ],
    relatedSlugs: ["ig-carousel", "film-strip", "polaroid-frame"],
  },
  {
    slug: "halftone-maker",
    name: "Halftone & Risograph Poster Maker",
    shortTitle: "Halftone",
    badge: "Print Dots",
    tagline: "Convert photos into vintage newspaper halftone dots and bold 2-color Risograph print posters in your browser.",
    description:
      "Create tactile comic, zine, and Risograph poster art from any image. Customize dot size, contrast, and authentic ink-on-paper colorways (Newsprint Black, Risograph Red, Cobalt Blue, Forest Green) with lossless PNG export.",
    seoTitle: "Free Halftone & Risograph Photo Effect Generator Online | chainroll.art",
    seoDescription:
      "Turn any photo into retro newspaper halftone dots or 2-color Risograph print art online for free. Adjust dot size, contrast, and ink colors — 100% private in your browser.",
    keywords: [
      "halftone image generator online",
      "risograph effect generator free",
      "photo to halftone dots browser",
      "vintage newspaper print filter",
      "pop art dot pattern converter",
    ],
    howToSteps: [
      "Drop any portrait, street shot, or graphic — or preview with our built-in sample.",
      "Adjust Dot Spacing and Contrast to control how bold or fine the print pattern looks.",
      "Pick a classic print ink & paper colorway (Newsprint, Risograph Red, Cobalt Zine, or Forest Ink) and optionally invert.",
      "Export a razor-sharp PNG ready for posters, album covers, or social posts.",
    ],
    features: [
      "True circular luminance-mapped halftone screening rendered at crisp resolution",
      "Four curated Risograph & newsprint ink/paper colorways plus invert toggle",
      "Real-time dot spacing and contrast sliders with Before/After comparison",
      "100% client-side HTML5 Canvas — instant previews with zero uploads",
    ],
    faqs: [
      {
        question: "What is a halftone photo effect?",
        answer:
          "Halftone simulates continuous-tone photography using varying sizes of dots — larger dots for dark shadows and tiny dots for bright highlights — just like classic newspapers, zines, and Risograph prints.",
      },
      {
        question: "What photos look best with Risograph halftone?",
        answer:
          "High-contrast portraits, architecture, and street photography produce the boldest, most graphic halftone posters.",
      },
      {
        question: "Can I use these halftone prints for posters or album art?",
        answer:
          "Yes. Exported PNG files are watermark-free and yours to use for personal or commercial creative projects.",
      },
      {
        question: "Are my images uploaded anywhere?",
        answer:
          "No. Every halftone dot is calculated locally inside your browser.",
      },
    ],
    relatedSlugs: ["pixel-art", "color-palette", "film-filter"],
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getRelatedTools(tool: ToolDefinition): ToolDefinition[] {
  return tool.relatedSlugs
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is ToolDefinition => Boolean(t));
}

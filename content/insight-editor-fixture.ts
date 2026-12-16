import { demoInsightIndex } from "@/content/insight-articles";
import { demoInsightBodies } from "@/content/insight-bodies";
import type { InsightEditorData } from "@/lib/insights/editor-data";

// Reuse the existing Home feature so this exercise preserves the preview design.
export const insightFixtureSlug = "corporate-decisions";

const source = demoInsightIndex.find(
  (record) => record.id === insightFixtureSlug,
);
if (!source?.image)
  throw new Error("The editor fixture needs its preview image.");

const { src, width, height, focalPoint, ...image } = source.image;
const id = "insight-corporate-decisions";

export const insightFixtureFile = {
  id: "file-insight-editor-sample-txt",
  filename: "corporate-decisions-sample.txt",
  mimeType: "text/plain",
  contents:
    "Legal Insights Series — local editor preview\n\nSample attachment for Navigating corporate decisions in a changing market. This file checks the download link and contains no firm publication.\n",
};

export const insightEditorFixture: InsightEditorData = {
  documents: [
    {
      _id: `drafts.${id}`,
      slug: { current: insightFixtureSlug },
      publicationStatus: "pending",
      demoOnly: true,
      title: source.title,
      excerpt: source.excerpt,
      type: source.type,
      publishedAt: source.publishedAt,
      revisedAt: source.revisedAt,
      keywords: source.keywords,
      authors: [{ _ref: "person-sample-contributor" }],
      practices: [{ _ref: "practice-corporate-commercial-advisory" }],
      image: {
        ...image,
        asset: { url: src, width, height },
        crop: { top: 0, right: 0, bottom: 0, left: 0 },
        hotspot: {
          x: focalPoint?.x ?? 0.5,
          y: focalPoint?.y ?? 0.5,
          width: 1,
          height: 1,
        },
      },
      ...demoInsightBodies[insightFixtureSlug],
      attachment: {
        title: "corporate decisions sample document",
        asset: {
          _id: insightFixtureFile.id,
          originalFilename: insightFixtureFile.filename,
          mimeType: insightFixtureFile.mimeType,
          size: new TextEncoder().encode(insightFixtureFile.contents)
            .byteLength,
        },
      },
    },
  ],
  homeArticles: [{ _ref: id }],
  authorIds: new Map([["person-sample-contributor", "sample-contributor"]]),
  practiceIds: new Map([
    ["practice-corporate-commercial-advisory", "corporate-commercial-advisory"],
  ]),
};

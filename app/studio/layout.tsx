import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  metadata as studioMetadata,
  viewport as studioViewport,
} from "next-sanity/studio";

export const metadata: Metadata = {
  ...studioMetadata,
  title: { absolute: "Dikko & Mahmoud Studio" },
  robots: { index: false, follow: false, nocache: true },
};

export const viewport = { ...studioViewport };

export default function StudioLayout({ children }: { children: ReactNode }) {
  return children;
}

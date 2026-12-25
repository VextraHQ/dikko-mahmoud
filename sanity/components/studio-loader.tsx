"use client";

import dynamic from "next/dynamic";

export const StudioLoader = dynamic(
  () => import("@/sanity/components/studio"),
  { ssr: false },
);

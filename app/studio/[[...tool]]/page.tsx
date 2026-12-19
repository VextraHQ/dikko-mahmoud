"use client";

import dynamic from "next/dynamic";
import { StudioSetup } from "@/sanity/components/studio-setup";
import { setupProblem } from "@/sanity/env";

const Studio = dynamic(() => import("@/sanity/components/studio"), {
  ssr: false,
});

export default function StudioPage() {
  if (setupProblem) return <StudioSetup problem={setupProblem} />;
  return <Studio />;
}

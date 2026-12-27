import { firmHomePreview } from "@/content/firm";

export type FirmFigure = { value: string; label: string; detail: string };

/** The firm's figures, with the offices line third when there is one. */
export function firmFacts(
  figures: readonly FirmFigure[],
  officeSummary: string | undefined,
): (FirmFigure & { compact?: boolean })[] {
  const presence = officeSummary
    ? [
        {
          value: officeSummary,
          label: firmHomePreview.presenceLabel,
          detail: "",
          compact: true,
        },
      ]
    : [];
  return [...figures.slice(0, 2), ...presence, ...figures.slice(2)];
}

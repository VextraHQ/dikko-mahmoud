// Shared media queries. `desktop` matches Tailwind's `lg` (64rem) and
// `desktopNavigation` matches `xl` (80rem), where the full menu starts.
export const mediaQueries = {
  desktop: "(min-width: 64rem)",
  desktopNavigation: "(min-width: 80rem)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
} as const;

/** One-off read for event handlers; use `useMediaQuery` while rendering. */
export function matchesMedia(query: string) {
  return window.matchMedia(query).matches;
}

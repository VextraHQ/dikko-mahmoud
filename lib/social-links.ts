import type { PreviewOptions } from "@/lib/publication";

/** Icons without an address show during review only, never on the live site. */
export function visibleSocialLinks<Link extends { href: string | null }>(
  links: readonly Link[],
  { allowPreview }: PreviewOptions,
) {
  return links.filter(({ href }) => href || allowPreview);
}

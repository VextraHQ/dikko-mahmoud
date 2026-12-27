import { describe, expect, it } from "vitest";
import { visibleSocialLinks } from "@/lib/social-links";

describe("social icons", () => {
  const links = [
    { label: "LinkedIn", href: "https://example.com/firm" },
    { label: "Facebook", href: null },
  ];

  it("keeps icons without an address visible during review", () => {
    expect(visibleSocialLinks(links, { allowPreview: true })).toEqual(links);
  });

  it("shows only icons with an address on the live site", () => {
    expect(visibleSocialLinks(links, { allowPreview: false })).toEqual([
      links[0],
    ]);
  });
});

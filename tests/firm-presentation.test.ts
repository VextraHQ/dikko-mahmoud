import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FirmHeroSection } from "@/components/firm/hero-section";

describe("The Firm without approved hero content", () => {
  it("retains the page heading and desktop header clearance", () => {
    const html = renderToStaticMarkup(
      createElement(FirmHeroSection, { copy: null }),
    );
    expect(html).toContain('id="firm-heading"');
    expect(html).toContain(">The Firm</h1>");
    expect(html).toContain("lg:pt-40");
    expect(html).toContain("data-header-dark");
    expect(html).not.toContain("Built on experience");
    expect(html).not.toContain("<img");
  });
});

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Hero } from "@/components/home/hero-section";
import { heroSlides } from "@/content/home";
import { readSiteContent } from "@/lib/editor/site-content";

vi.mock("@/lib/editor/site-content", () => ({ readSiteContent: vi.fn() }));

async function renderHero(count: number) {
  vi.mocked(readSiteContent).mockResolvedValue({
    heroSlides: heroSlides.slice(0, count),
  } as unknown as Awaited<ReturnType<typeof readSiteContent>>);
  return renderToStaticMarkup(await Hero());
}

afterEach(() => vi.clearAllMocks());

describe("Home's top slides", () => {
  it("shows one slide as a still photograph without controls", async () => {
    const html = await renderHero(1);
    expect(html).toContain(heroSlides[0].description);
    expect(html).not.toMatch(/Next slide|Previous slide|Choose slide/);
  });

  it("shows the controls from two slides", async () => {
    const html = await renderHero(2);
    expect(html).toContain("Next slide");
    expect(html).toContain("Choose slide");
  });
});

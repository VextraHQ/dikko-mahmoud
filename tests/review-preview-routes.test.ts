import { describe, expect, it } from "vitest";
import { isReviewPreviewPath, routes } from "@/lib/routes";

describe("CMS preview destinations", () => {
  it("accepts every connected page and new record addresses", () => {
    for (const route of [
      routes.home,
      routes.firm,
      routes.people,
      routes.person("sample-person"),
      routes.practiceAreas,
      routes.practiceArea("sample-practice"),
      routes.experience,
      routes.matter("sample-matter"),
      routes.insights,
      routes.insight("sample-article"),
      routes.contact,
      routes.smeRetainer,
      routes.privacy,
      routes.terms,
      routes.cookies,
    ])
      expect(isReviewPreviewPath(route)).toBe(true);
  });
  it("refuses endpoints, held routes and arbitrary paths", () => {
    for (const route of [
      "/admin",
      "/api/draft-mode/enable",
      routes.awards,
      routes.careers,
      routes.insightDownload("sample"),
      "/people/sample/share-card.png",
      "/random",
      "//example.com",
      "/people/invalid%2fpath",
    ])
      expect(isReviewPreviewPath(route)).toBe(false);
  });
});

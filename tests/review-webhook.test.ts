import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";
import { siteConfig } from "@/content/site";
import { POST } from "@/app/api/sanity/revalidate/route";
import {
  cmsEnabled,
  cmsSettings,
  readReviewSnapshot,
} from "@/lib/editor/sanity-review";

const { revalidateTag, parseBody } = vi.hoisted(() => ({
  revalidateTag: vi.fn(),
  parseBody: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidateTag,
  unstable_cache: (read: () => Promise<unknown>) => read,
}));
vi.mock("next-sanity/webhook", () => ({ parseBody }));

const fetchContent = vi.fn();

const event = {
  _id: "sample-record",
  _type: "insight",
  dataset: "review",
  projectId: "sample-project",
};
const request = new Request("https://example.com/api/sanity/revalidate", {
  method: "POST",
}) as NextRequest;

function settings(dataset = "review") {
  vi.stubEnv("SANITY_CONTENT_MODE", dataset);
  vi.stubEnv("SANITY_API_READ_TOKEN", "test-token");
  vi.stubEnv("SANITY_REVALIDATE_SECRET", "test-secret");
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "sample-project");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", dataset);
  vi.stubEnv("VERCEL_ENV", "preview");
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchContent);
  fetchContent.mockImplementation(async () =>
    Response.json({ result: { documents: [], assets: [] } }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("review webhook cache refresh", () => {
  it("clears client content and replaces the rest for a valid event", async () => {
    settings();
    parseBody.mockResolvedValue({ isValidSignature: true, body: event });
    expect((await POST(request)).status).toBe(200);
    expect(revalidateTag.mock.calls).toEqual([
      ["sanity-clients", { expire: 0 }],
      ["sanity-content", "max"],
    ]);
  });

  it.each([
    ["answers with an error", async () => new Response(null, { status: 500 })],
    ["can't be reached", () => Promise.reject(new Error("timeout"))],
  ])("keeps the cached pages when Sanity %s", async (_, answer) => {
    settings();
    fetchContent.mockImplementation(answer);
    parseBody.mockResolvedValue({ isValidSignature: true, body: event });
    expect((await POST(request)).status).toBe(503);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it.each(["matter", "practiceExample", "client"])(
    "clears only client content when a %s changes while Sanity is down",
    async (_type) => {
      settings();
      fetchContent.mockRejectedValue(new Error("offline"));
      parseBody.mockResolvedValue({
        isValidSignature: true,
        body: { ...event, _type },
      });
      expect((await POST(request)).status).toBe(503);
      expect(revalidateTag.mock.calls).toEqual([
        ["sanity-clients", { expire: 0 }],
      ]);
    },
  );

  it.each([
    { signature: false, body: event, status: 401 },
    { signature: true, body: { ...event, dataset: "production" }, status: 403 },
    {
      signature: true,
      body: { ...event, projectId: "other-project" },
      status: 403,
    },
    {
      signature: true,
      body: { ...event, _id: "drafts.sample-record" },
      status: 400,
    },
    { signature: true, body: { ...event, _id: 12 }, status: 400 },
  ])(
    "refuses invalid events without revalidating",
    async ({ signature, body, status }) => {
      settings();
      parseBody.mockResolvedValue({ isValidSignature: signature, body });
      expect((await POST(request)).status).toBe(status);
      expect(revalidateTag).not.toHaveBeenCalled();
    },
  );
});

describe("reading published content without a cached copy", () => {
  const isClientRead = (url: URL) =>
    url.searchParams.get("$types")!.includes("client");

  function answerUnless(fails: (url: URL) => boolean) {
    settings();
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchContent.mockImplementation(async (url: URL) => {
      if (fails(url)) throw new Error("offline");
      const _type = isClientRead(url) ? "client" : "person";
      return Response.json({
        result: { documents: [{ _id: _type, _type }], assets: [] },
      });
    });
  }

  const types = async () =>
    (await readReviewSnapshot()).documents.map((document) => document._type);

  it("joins the site's records and the clients'", async () => {
    answerUnless(() => false);
    await expect(types()).resolves.toEqual(["person", "client"]);
  });

  it("leaves clients out when they can't be read", async () => {
    answerUnless(isClientRead);
    await expect(types()).resolves.toEqual(["person"]);
  });

  it("fails when the site's own records can't be read", async () => {
    answerUnless((url) => !isClientRead(url));
    await expect(types()).rejects.toThrow("offline");
  });
});

describe("which Sanity dataset the website reads", () => {
  it("reads review everywhere except the live site", () => {
    settings();
    expect(cmsSettings().dataset).toBe("review");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(() => cmsSettings()).toThrow();
  });

  it("reads production only on the live site", () => {
    settings("production");
    expect(() => cmsSettings()).toThrow();
    vi.stubEnv("VERCEL_ENV", "production");
    expect(cmsSettings().dataset).toBe("production");
  });

  it("needs matching settings", () => {
    settings();
    vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "production");
    expect(() => cmsSettings()).toThrow();
  });

  it("uses the content in the code when no mode is set", () => {
    settings("");
    expect(cmsEnabled()).toBe(false);
  });

  it("stops on a misspelled mode anywhere", () => {
    settings("prodution");
    for (const deployment of ["production", "preview", undefined]) {
      vi.stubEnv("VERCEL_ENV", deployment);
      expect(() => cmsEnabled()).toThrow("SANITY_CONTENT_MODE");
    }
  });

  it("stops the launched live site when the mode is missing", () => {
    vi.spyOn(siteConfig, "indexable", "get").mockReturnValue(true as never);
    settings("");
    expect(cmsEnabled()).toBe(false);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(() => cmsEnabled()).toThrow("SANITY_CONTENT_MODE");
    settings("production");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(cmsEnabled()).toBe(true);
  });
});

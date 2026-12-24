import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";
import { POST } from "@/app/api/sanity/revalidate/route";
import { cmsEnabled, cmsSettings } from "@/lib/editor/sanity-review";

const { revalidateTag, revalidatePath, parseBody } = vi.hoisted(() => ({
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
  parseBody: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidateTag, revalidatePath }));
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
  vi.clearAllMocks();
});

describe("review webhook cache refresh", () => {
  it("refreshes the shared content cache and rendered sitemap for a valid event", async () => {
    settings();
    parseBody.mockResolvedValue({ isValidSignature: true, body: event });
    expect((await POST(request)).status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledWith("sanity-content", {
      expire: 0,
    });
    expect(revalidatePath).toHaveBeenCalledWith("/sitemap.xml");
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
    expect(revalidatePath).not.toHaveBeenCalled();
  });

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
      expect(revalidatePath).not.toHaveBeenCalled();
    },
  );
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

  it("stays off without a known mode, and needs matching settings", () => {
    settings();
    vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "production");
    expect(() => cmsSettings()).toThrow();
    for (const mode of ["", "other"]) {
      vi.stubEnv("SANITY_CONTENT_MODE", mode);
      expect(cmsEnabled()).toBe(false);
    }
  });
});

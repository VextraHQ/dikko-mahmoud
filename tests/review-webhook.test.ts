import { afterEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";
import { POST } from "@/app/api/sanity/revalidate/route";

const { revalidateTag, revalidatePath, parseBody } = vi.hoisted(() => ({
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
  parseBody: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidateTag, revalidatePath }));
vi.mock("next-sanity/webhook", () => ({ parseBody }));

const event = {
  _id: "sample-record",
  _type: "insight",
  dataset: "review",
  projectId: "sample-project",
};
const request = new Request("https://example.com/api/sanity/revalidate", {
  method: "POST",
}) as NextRequest;

function settings() {
  vi.stubEnv("SANITY_CONTENT_MODE", "review");
  vi.stubEnv("SANITY_REVALIDATE_SECRET", "test-secret");
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "sample-project");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "review");
  vi.stubEnv("VERCEL_ENV", "preview");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("review webhook cache refresh", () => {
  it("refreshes the shared content cache and rendered sitemap for a valid event", async () => {
    settings();
    parseBody.mockResolvedValue({ isValidSignature: true, body: event });
    expect((await POST(request)).status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledWith("sanity-review-content", {
      expire: 0,
    });
    expect(revalidatePath).toHaveBeenCalledWith("/sitemap.xml");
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

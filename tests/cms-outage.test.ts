import "next/dist/server/node-environment-baseline";
import { IncrementalCache } from "next/dist/server/lib/incremental-cache";
import { workAsyncStorage } from "next/dist/server/app-render/work-async-storage.external";
import { workUnitAsyncStorage } from "next/dist/server/app-render/work-unit-async-storage.external";
import { executeRevalidates } from "next/dist/server/revalidation-utils";
import type { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/sanity/revalidate/route";
import { readReviewSnapshot } from "@/lib/editor/sanity-review";

const { parseBody } = vi.hoisted(() => ({ parseBody: vi.fn() }));
vi.mock("next-sanity/webhook", () => ({ parseBody }));

let incrementalCache: IncrementalCache;
let published: { _id: string; _type: string }[];
let readsLeft: number;

beforeEach(() => {
  vi.stubEnv("SANITY_CONTENT_MODE", "review");
  vi.stubEnv("SANITY_API_READ_TOKEN", "test-token");
  vi.stubEnv("SANITY_REVALIDATE_SECRET", "test-secret");
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "sample-project");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "review");
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.spyOn(console, "error").mockImplementation(() => {});

  published = [
    { _id: "practice", _type: "practice" },
    { _id: "withdrawn", _type: "matter" },
    { _id: "remaining", _type: "matter" },
  ];
  readsLeft = Infinity;
  vi.stubGlobal("fetch", async (url: URL) => {
    if (readsLeft-- <= 0) throw new Error("offline");
    const types = JSON.parse(url.searchParams.get("$types")!);
    const documents = published.filter(({ _type }) => types.includes(_type));
    return Response.json({ result: { documents, assets: [] } });
  });
  incrementalCache = new IncrementalCache({
    dev: false,
    minimalMode: false,
    fs: {} as never,
    serverDistDir: "unused",
    flushToDisk: false,
    maxMemoryCacheSize: 1_000_000,
    requestHeaders: {},
    getPrerenderManifest: () =>
      ({ routes: {}, preview: { previewModeId: "test" } }) as never,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

/** Runs one request against Next's real cache, then applies its refreshes. */
async function request<T>(path: string, isPage: boolean, run: () => T) {
  const workStore = {
    route: path,
    page: path,
    incrementalCache,
    isStaticGeneration: isPage,
    cacheLifeProfiles: { max: { expire: 31_536_000 } },
  } as never;
  const workUnitStore = {
    type: "request",
    phase: "action",
    url: { pathname: path, search: "" },
    implicitTags: { tags: [`_N_T_${path}`] },
  } as never;
  const result = await workAsyncStorage.run(workStore, () =>
    workUnitAsyncStorage.run(workUnitStore, run),
  );
  await executeRevalidates(workStore);
  // The cache compares times in milliseconds.
  await new Promise((resolve) => setTimeout(resolve, 5));
  return result;
}

async function recordsOn(path: string, isPage = true) {
  const { documents } = await request(path, isPage, () => readReviewSnapshot());
  return documents.map(({ _id }) => _id);
}

async function notify(_type: string) {
  parseBody.mockResolvedValue({
    isValidSignature: true,
    body: {
      _id: "sample",
      _type,
      dataset: "review",
      projectId: "sample-project",
    },
  });
  const response = await request("/api/sanity/revalidate", false, () =>
    POST({} as NextRequest),
  );
  return response.status;
}

it("keeps the site up when Sanity fails right after answering the refresh", async () => {
  expect(await recordsOn("/")).toEqual(["practice", "withdrawn", "remaining"]);

  published = published.filter(({ _id }) => _id !== "withdrawn");
  readsLeft = 1;
  expect(await notify("matter")).toBe(200);

  expect(await recordsOn("/")).toEqual(["practice"]);
  expect(await recordsOn("/sitemap.xml", false)).toEqual(["practice"]);

  readsLeft = Infinity;
  expect(await recordsOn("/")).toEqual(["practice", "remaining"]);
});

it("shows a published change on the next page load", async () => {
  await recordsOn("/");
  published.push({ _id: "new-practice", _type: "practice" });
  expect(await notify("practice")).toBe(200);
  expect(await recordsOn("/")).toContain("new-practice");
});

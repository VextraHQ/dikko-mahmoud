import { afterEach, describe, expect, it, vi } from "vitest";
import { contact } from "@/content/contact";
import { deliverWithResend, deliveryMode } from "@/lib/email/resend";
import { DeliveryRejected } from "@/lib/email/send-enquiry";
import { enquiryServices } from "@/lib/email/services";
import { passesTurnstile, turnstileSiteKey } from "@/lib/email/turnstile";
import { upstashServices } from "@/lib/email/upstash";
import { rateLimit } from "@/lib/email/simulated-services";

function answer(body: unknown, status = 200) {
  const request = vi.fn<typeof fetch>(async () =>
    Response.json(body, { status }),
  );
  vi.stubGlobal("fetch", request);
  return request;
}

function upstash() {
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://sample.upstash.test");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "sample");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Turnstile", () => {
  it("accepts only a token Cloudflare confirms", async () => {
    answer({ success: true });
    await expect(passesTurnstile("token")).resolves.toBe(true);
    answer({ success: false, "error-codes": ["timeout-or-duplicate"] });
    await expect(passesTurnstile("token")).resolves.toBe(false);
  });

  it("refuses a missing or malformed token without asking", async () => {
    const request = answer({ success: true });
    for (const token of ["", null, undefined, 7, "a".repeat(2049)])
      await expect(passesTurnstile(token)).resolves.toBe(false);
    expect(request).not.toHaveBeenCalled();
  });

  it("breaks, rather than passes, when Cloudflare has a problem", async () => {
    answer({}, 500);
    await expect(passesTurnstile("token")).rejects.toThrow();
  });

  it.each([
    ["missing", "", ""],
    [
      "always-pass test",
      "1x00000000000000000000AA",
      "1x0000000000000000000000000000000AA",
    ],
    [
      "always-fail test",
      "2x00000000000000000000AB",
      "2x0000000000000000000000000000000AA",
    ],
    [
      "other test",
      "3x00000000000000000000FF",
      "3x0000000000000000000000000000000AA",
    ],
  ])("refuses %s keys on the live site", async (_name, site, secret) => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", site);
    vi.stubEnv("TURNSTILE_SECRET_KEY", secret);
    expect(turnstileSiteKey()).toBe(site || "1x00000000000000000000AA");
    vi.stubEnv("VERCEL_ENV", "production");
    const request = answer({ success: true });
    expect(turnstileSiteKey()).toBe("");
    await expect(passesTurnstile("token")).rejects.toThrow("missing");
    expect(request).not.toHaveBeenCalled();
  });

  it("uses real keys on the live site", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "0x-sample-site");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "0x-sample-secret");
    const request = answer({ success: true });
    expect(turnstileSiteKey()).toBe("0x-sample-site");
    await expect(passesTurnstile("token")).resolves.toBe(true);
    expect(String(request.mock.calls[0][1]?.body)).toContain(
      "0x-sample-secret",
    );
  });
});

describe("Upstash", () => {
  it("allows visits up to the limit", async () => {
    upstash();
    answer([{ result: null }, { result: rateLimit.max }]);
    await expect(upstashServices.withinRateLimit("192.0.2.1")).resolves.toBe(
      true,
    );
    answer([{ result: null }, { result: rateLimit.max + 1 }]);
    await expect(upstashServices.withinRateLimit("192.0.2.1")).resolves.toBe(
      false,
    );
  });

  it("does not store the visitor's address as written", async () => {
    upstash();
    const request = answer([{ result: "OK" }, { result: 1 }]);
    await upstashServices.withinRateLimit("192.0.2.1");
    expect(String(request.mock.calls[0][1]?.body)).not.toContain("192.0.2.1");
  });

  it("returns the first attempt already kept", async () => {
    upstash();
    const first = {
      receivedAt: "2026-12-20T09:30:00.000Z",
      firmEmail: "firm@example.com",
      receiptContact: contact,
    };
    answer([{ result: null }, { result: JSON.stringify(first) }]);
    await expect(
      upstashServices.firstAttempt("id", {
        ...first,
        firmEmail: "new@example.com",
      }),
    ).resolves.toEqual(first);
  });

  it("breaks when the answer has no usable count or attempt", async () => {
    upstash();
    for (const result of [undefined, null, "", "1", 0, -1, 1.5]) {
      answer([{ result: "OK" }, { result }]);
      await expect(upstashServices.withinRateLimit("a")).rejects.toThrow();
    }
    answer([{ result: "OK" }, { result: 1 }], 503);
    await expect(upstashServices.withinRateLimit("a")).rejects.toThrow();
    answer([{ result: "OK" }, { result: null }]);
    await expect(
      upstashServices.firstAttempt("id", {
        receivedAt: "2026-12-20T09:30:00.000Z",
        firmEmail: "firm@example.com",
        receiptContact: contact,
      }),
    ).rejects.toThrow();
  });

  it("breaks when a command fails or the settings are missing", async () => {
    upstash();
    answer({ error: "ERR unauthorized" }, 401);
    await expect(upstashServices.withinRateLimit("a")).rejects.toThrow();
    answer([{ result: "OK" }, { error: "ERR" }]);
    await expect(upstashServices.withinRateLimit("a")).rejects.toThrow();
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    await expect(upstashServices.withinRateLimit("a")).rejects.toThrow(
      "missing",
    );
  });
});

describe("Resend", () => {
  const email = {
    to: "visitor@example.com",
    replyTo: "visitor@example.com",
    subject: "Sample",
    html: "<p>Sample</p>",
    text: "Sample",
  };

  function resend() {
    vi.stubEnv("RESEND_API_KEY", "sample");
    vi.stubEnv("ENQUIRY_TO_EMAIL", "inbox@example.com");
  }

  function live() {
    resend();
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("ENQUIRY_FROM_EMAIL", "website@mail.example.com");
    vi.spyOn(console, "error").mockImplementation(() => {});
  }

  it.each([
    ["", "", "simulated", "simulated"],
    ["", "", "typo", "simulated"],
    ["", "", "test", "test"],
    ["preview", "1", "live", "test"],
    ["", "1", "live", "test"],
    ["production", "1", "simulated", "live"],
    ["production", "1", "test", "live"],
  ])(
    "keeps email routing safe (%s, %s, %s)",
    (hosting, vercel, mode, expected) => {
      resend();
      vi.stubEnv("VERCEL_ENV", hosting);
      vi.stubEnv("VERCEL", vercel);
      vi.stubEnv("EMAIL_MODE", mode);
      expect(deliveryMode()).toBe(expected);
    },
  );

  it.each(["RESEND_API_KEY", "ENQUIRY_TO_EMAIL", "ENQUIRY_FROM_EMAIL"])(
    "refuses local live delivery without %s",
    async (setting) => {
      live();
      vi.stubEnv("VERCEL_ENV", "");
      vi.stubEnv("VERCEL", "");
      vi.stubEnv("EMAIL_MODE", "live");
      vi.stubEnv(setting, "");
      const request = answer({});
      await expect(
        enquiryServices().deliver(email, "key"),
      ).rejects.toBeInstanceOf(DeliveryRejected);
      expect(request).not.toHaveBeenCalled();
    },
  );

  it("sends from the live site to the real recipient", async () => {
    live();
    const request = answer({ id: "sample" });
    expect(deliveryMode()).toBe("live");
    await enquiryServices().deliver(email, "key");
    const options = request.mock.calls[0][1];
    expect(JSON.parse(String(options?.body))).toMatchObject({
      from: "Dikko & Mahmoud <website@mail.example.com>",
      to: "visitor@example.com",
    });
    expect(options?.headers).toMatchObject({ "Idempotency-Key": "key" });
  });

  it.each(["RESEND_API_KEY", "ENQUIRY_TO_EMAIL", "ENQUIRY_FROM_EMAIL"])(
    "refuses on the live site without %s, instead of pretending",
    async (setting) => {
      live();
      vi.stubEnv(setting, "");
      const request = answer({ id: "sample" });
      await expect(
        enquiryServices().deliver(email, "key"),
      ).rejects.toBeInstanceOf(DeliveryRejected);
      expect(request).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["development", ""],
    ["production", ""],
    ["production", "preview"],
  ])("sends to the test inbox only (%s, %s)", async (mode, hosting) => {
    resend();
    vi.stubEnv("NODE_ENV", mode);
    vi.stubEnv("VERCEL_ENV", hosting);
    vi.stubEnv("ENQUIRY_FROM_EMAIL", "website@mail.example.com");
    expect(deliveryMode()).toBe("test");
    const request = answer({ id: "sample" });
    await enquiryServices().deliver(email, "key");
    const options = request.mock.calls[0][1];
    expect(JSON.parse(String(options?.body))).toMatchObject({
      from: "Dikko & Mahmoud <onboarding@resend.dev>",
      to: "inbox@example.com",
      reply_to: "visitor@example.com",
    });
    expect(options?.headers).toMatchObject({ "Idempotency-Key": "key" });
  });

  it.each(["RESEND_API_KEY", "ENQUIRY_TO_EMAIL"])(
    "simulates sending on a review site without %s",
    async (setting) => {
      resend();
      vi.stubEnv("VERCEL_ENV", "preview");
      vi.stubEnv(setting, "");
      const request = answer({ id: "sample" });
      expect(deliveryMode()).toBe("simulated");
      await enquiryServices().deliver(email, "key");
      expect(request).not.toHaveBeenCalled();
    },
  );

  it("is certain nothing was sent only when Resend refuses", async () => {
    live();
    for (const [status, isRefused] of [
      [403, true],
      [422, true],
      [429, true],
      [409, false],
      [500, false],
    ] as const) {
      answer({}, status);
      const error = await deliverWithResend(email, "key").catch((e) => e);
      expect(error).toBeInstanceOf(Error);
      expect(error instanceof DeliveryRejected).toBe(isRefused);
    }
  });
});

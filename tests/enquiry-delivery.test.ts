import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { submitEnquiry } from "@/app/(site)/contact/actions";
import { contact } from "@/content/contact";
import { visitorAddress } from "@/lib/email/guard";
import {
  DeliveryRejected,
  deliveryTimeoutMs,
  enquiryKey,
  sendEnquiry,
  type EnquiryServices,
  type OutgoingEmail,
} from "@/lib/email/send-enquiry";
import {
  rateLimit,
  simulatedProblems,
  simulatedServices,
} from "@/lib/email/simulated-services";
import { failureAfter, type EnquiryResult } from "@/lib/enquiry";
import { fullEnquiry } from "./fixtures/enquiries";

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "192.0.2.1" }),
}));

const verifyUrl = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const goodToken = "XXXX.DUMMY.TOKEN.XXXX";

/** Turnstile accepts only `goodToken`; anything else goes to `others`. */
function answerFetch(
  others: () => Promise<Response> = () => Promise.reject(new Error("offline")),
) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string | URL, init?: RequestInit) => {
      if (String(url) !== verifyUrl) return others();
      const { response } = JSON.parse(String(init?.body));
      return Response.json({ success: response === goodToken });
    }),
  );
}

vi.mock("next/cache", () => ({
  unstable_cache: (read: () => Promise<unknown>) => read,
}));

const firmEmail = "firm@example.com";
const receiptContact = { ...contact, email: "info@example.com" };

const submission = "00000000-0000-4000-8000-000000000001";
const another = "00000000-0000-4000-8000-000000000002";

const templates = {
  notification: async (_: unknown, receivedAt: Date) => ({
    html: receivedAt.toISOString(),
    text: "",
  }),
  receipt: async () => ({ html: "receipt", text: "" }),
};

function setup(overrides: Partial<EnquiryServices> = {}) {
  const sent: OutgoingEmail[] = [];
  const services = {
    ...simulatedServices({ onAccept: (email) => sent.push(email) }),
    ...overrides,
  };
  const send = (
    input: unknown = fullEnquiry,
    { id = submission, address = "192.0.2.1" } = {},
  ) =>
    sendEnquiry({
      input,
      submissionId: id,
      spamToken: goodToken,
      address,
      firmEmail,
      receiptContact,
      services,
      templates,
    });
  const toFirm = () => sent.filter((email) => email.to === firmEmail);
  return { send, sent, toFirm };
}

const from = (email: string) => ({ ...fullEnquiry, email });

/** The status of an attempt that was not received. */
function statusOf(result: EnquiryResult) {
  if (result.status === "received") throw new Error("Unexpectedly received");
  return result.status;
}

const never = () => new Promise<never>(() => {});

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-20T09:30:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("a normal enquiry", () => {
  it("sends the firm's email first, then a receipt", async () => {
    const { send, sent } = setup();
    await expect(send()).resolves.toMatchObject({
      status: "received",
      receipt: "sent",
    });
    expect(sent.map((email) => email.to)).toEqual([
      firmEmail,
      fullEnquiry.email,
    ]);
    expect(sent[0].replyTo).toBe(fullEnquiry.email);
    expect(sent[1].replyTo).toBe(firmEmail);
  });
});

describe("enquiries that must send nothing", () => {
  it.each([
    ["malformed input", null],
    ["a missing message", { ...fullEnquiry, message: "" }],
    ["a filled honeypot", { ...fullEnquiry, website: "spam.example" }],
  ])("rejects %s", async (_, input) => {
    const { send, sent } = setup();
    await expect(send(input)).resolves.toEqual({ status: "invalid" });
    expect(sent).toEqual([]);
  });

  it.each([
    ["no submission ID", undefined],
    ["a submission ID that is not a UUID", "retry-1"],
  ])("rejects %s", async (_, id) => {
    const { sent } = setup();
    const result = await sendEnquiry({
      input: fullEnquiry,
      submissionId: id,
      spamToken: goodToken,
      address: "192.0.2.1",
      firmEmail,
      receiptContact,
      services: simulatedServices(),
      templates,
    });
    expect(result).toEqual({ status: "invalid" });
    expect(sent).toEqual([]);
  });

  it("refuses a failed spam check", async () => {
    const { send, sent } = setup();
    await expect(send(from(simulatedProblems.spam))).resolves.toEqual({
      status: "refused",
      reason: "spam",
    });
    expect(sent).toEqual([]);
  });

  it("refuses a flood from one address, then allows it again later", async () => {
    const { send, sent } = setup();
    const message = (n: number) => ({
      ...fullEnquiry,
      message: `Sample enquiry number ${n} with enough detail.`,
    });
    const id = (n: number) =>
      `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
    for (let n = 0; n < rateLimit.max; n++) {
      await expect(send(message(n), { id: id(n) })).resolves.toMatchObject({
        status: "received",
      });
    }
    const before = sent.length;
    const refused = { status: "refused", reason: "rate-limited" };
    await expect(send(message(99), { id: id(99) })).resolves.toEqual(refused);
    expect(sent).toHaveLength(before);

    await expect(
      send(message(99), { id: id(99), address: "192.0.2.2" }),
    ).resolves.toMatchObject({ status: "received" });
    vi.advanceTimersByTime(rateLimit.windowMs);
    await expect(send(message(100), { id: id(100) })).resolves.toMatchObject({
      status: "received",
    });
  });

  it("refuses when a check breaks or never answers", async () => {
    const broken = setup({
      withinRateLimit: () => Promise.reject(new Error("offline")),
    });
    const refused = { status: "refused", reason: "guard-failed" };
    await expect(broken.send()).resolves.toEqual(refused);

    const hanging = setup({ passesSpamCheck: never });
    const result = hanging.send();
    await vi.runAllTimersAsync();
    await expect(result).resolves.toEqual(refused);
    expect([...broken.sent, ...hanging.sent]).toEqual([]);
  });
});

describe("repeated submissions", () => {
  it("sends the firm one email when a submission is retried", async () => {
    const { send, sent, toFirm } = setup();
    await send();
    await expect(send()).resolves.toMatchObject({ status: "received" });
    expect(toFirm()).toHaveLength(1);
    expect(sent).toHaveLength(2);
  });

  it("sends the firm one email when two attempts arrive at once", async () => {
    const { send, sent, toFirm } = setup();
    const results = await Promise.all([send(), send(), send()]);
    expect(results.map((result) => result.status)).toEqual([
      "received",
      "received",
      "received",
    ]);
    expect(toFirm()).toHaveLength(1);
    expect(sent).toHaveLength(2);
  });

  it("sends a deliberate new submission, even with the same words", async () => {
    const { send, sent, toFirm } = setup();
    await send(fullEnquiry, { id: submission });
    await send(fullEnquiry, { id: another });
    expect(toFirm()).toHaveLength(2);
    expect(sent).toHaveLength(4);
  });

  it("sends details changed after a failed attempt as a new email", async () => {
    const { send, toFirm } = setup();
    await send();
    await send({ ...fullEnquiry, message: `${fullEnquiry.message} And more.` });
    expect(toFirm()).toHaveLength(2);
  });

  it("keys emails by submission, not by content alone", () => {
    expect(enquiryKey(submission, fullEnquiry)).toBe(
      enquiryKey(submission, { ...fullEnquiry }),
    );
    expect(enquiryKey(another, fullEnquiry)).not.toBe(
      enquiryKey(submission, fullEnquiry),
    );
    expect(enquiryKey(submission, fullEnquiry)).toMatch(
      new RegExp(`^${submission}-[0-9a-f]{16}$`),
    );
  });
});

describe("delivery problems", () => {
  it("fails and sends no receipt when the firm's email is rejected", async () => {
    const { send, sent } = setup();
    await expect(send(from(simulatedProblems.rejected))).resolves.toMatchObject(
      { status: "not-delivered" },
    );
    expect(sent).toEqual([]);
  });

  it("lets the visitor retry after a temporary rejection", async () => {
    const { deliver } = simulatedServices();
    const keys: string[] = [];
    const flaky = vi
      .fn<EnquiryServices["deliver"]>(async (email, key) => {
        keys.push(key);
        await deliver(email, key);
      })
      .mockRejectedValueOnce(new DeliveryRejected("try later"));
    const { send } = setup({ deliver: flaky });
    await expect(send()).resolves.toMatchObject({ status: "not-delivered" });
    await expect(send()).resolves.toMatchObject({ status: "received" });
    expect(keys).toHaveLength(2);
  });

  it("reports a lost connection as uncertain, not as a rejection", async () => {
    const { send, sent } = setup({
      deliver: () => Promise.reject(new Error("ECONNRESET")),
    });
    await expect(send()).resolves.toMatchObject({ status: "uncertain" });
    expect(sent).toEqual([]);
  });

  it("knows nothing was sent when the email could not be prepared", async () => {
    const deliver = vi.fn<EnquiryServices["deliver"]>();
    const { send } = setup({
      deliver,
      firstAttempt: () => Promise.reject(new Error("offline")),
    });
    await expect(send()).resolves.toMatchObject({ status: "not-delivered" });
    expect(deliver).not.toHaveBeenCalled();
  });

  it("reports a timeout as uncertain, and a retry sends nothing twice", async () => {
    const { send, sent, toFirm } = setup();
    const slow = from(simulatedProblems.slow);
    const first = send(slow);
    await vi.advanceTimersByTimeAsync(deliveryTimeoutMs);
    await expect(first).resolves.toMatchObject({ status: "uncertain" });
    expect(toFirm()).toHaveLength(1);

    await expect(send(slow)).resolves.toMatchObject({
      status: "received",
      receipt: "sent",
    });
    expect(toFirm()).toHaveLength(1);
    expect(sent).toHaveLength(2);
  });

  it("keeps the first arrival time, so a retry is the same email", async () => {
    const bodies: string[] = [];
    const { send } = setup({
      deliver: async (email, key) => {
        if (key.startsWith("notification")) bodies.push(email.html);
        if (bodies.length === 1) throw new Error("offline");
      },
    });
    await send();
    vi.advanceTimersByTime(60_000);
    await send();
    expect(bodies[0]).toBe("2026-12-20T09:30:00.000Z");
    expect(bodies[1]).toBe(bodies[0]);
  });

  it("repeats the first try's inbox and practice name if they change", async () => {
    const emails: OutgoingEmail[] = [];
    const services = {
      ...simulatedServices(),
      deliver: async (email: OutgoingEmail, key: string) => {
        if (key.startsWith("notification")) emails.push(email);
        if (emails.length === 1) throw new Error("offline");
      },
    };
    for (const [inbox, label] of [
      [firmEmail, "Tax disputes"],
      ["new-inbox@example.com", "Tax and revenue"],
    ]) {
      await sendEnquiry({
        input: { ...fullEnquiry, practice: "tax" },
        submissionId: submission,
        spamToken: goodToken,
        address: "192.0.2.1",
        firmEmail: inbox,
        receiptContact,
        practiceOptions: [{ value: "tax", label }],
        services,
        templates,
      });
    }
    expect(emails).toHaveLength(2);
    expect(emails[1]).toEqual(emails[0]);
    expect(emails[0].to).toBe(firmEmail);
    expect(emails[0].subject).toContain("Tax disputes");
  });

  it("still counts as received when only the receipt fails", async () => {
    const { send, sent } = setup();
    await expect(
      send(from(simulatedProblems.receiptRejected)),
    ).resolves.toMatchObject({ status: "received", receipt: "failed" });
    expect(sent.map((email) => email.to)).toEqual([firmEmail]);
  });

  it("still counts as received when the receipt never answers", async () => {
    const { send } = setup({
      deliver: async (_, key) => {
        if (key.startsWith("receipt")) await never();
      },
    });
    const result = send();
    await vi.advanceTimersByTimeAsync(deliveryTimeoutMs);
    await expect(result).resolves.toMatchObject({
      status: "received",
      receipt: "failed",
    });
  });
});

describe("what the visitor is told after a retry", () => {
  it("stays uncertain once an attempt may have arrived", () => {
    expect(failureAfter(null, "failed")).toBe("failed");
    expect(failureAfter("failed", "failed")).toBe("failed");
    expect(failureAfter("failed", "uncertain")).toBe("uncertain");
    expect(failureAfter("uncertain", "failed")).toBe("uncertain");
    expect(failureAfter("uncertain", "invalid")).toBe("uncertain");
    expect(failureAfter("uncertain", "limited")).toBe("uncertain");
  });

  it("otherwise explains the latest attempt", () => {
    expect(failureAfter(null, "invalid")).toBe("failed");
    expect(failureAfter("failed", "limited")).toBe("limited");
    expect(failureAfter("limited", "unchecked")).toBe("unchecked");
  });
});

describe("visitor address", () => {
  it("reads the platform's headers, first visitor first", () => {
    const address = (headers: HeadersInit) =>
      visitorAddress(new Headers(headers));
    expect(address({ "x-forwarded-for": "192.0.2.1, 10.0.0.1" })).toBe(
      "192.0.2.1",
    );
    expect(address({ "x-real-ip": "192.0.2.2" })).toBe("192.0.2.2");
    expect(address({})).toBe("unknown");
  });
});

describe("the Contact action", () => {
  beforeEach(() => {
    vi.useRealTimers();
    answerFetch();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("answers invalid for malformed input instead of failing", async () => {
    await expect(submitEnquiry(null, submission, goodToken)).resolves.toEqual({
      status: "invalid",
    });
    await expect(
      submitEnquiry(
        { ...fullEnquiry, reason: "other", topic: null },
        submission,
        goodToken,
      ),
    ).resolves.toEqual({ status: "invalid" });
    await expect(submitEnquiry(fullEnquiry, null, goodToken)).resolves.toEqual({
      status: "invalid",
    });
  });

  it("receives a valid enquiry as a preview", async () => {
    await expect(
      submitEnquiry(fullEnquiry, submission, goodToken),
    ).resolves.toEqual({
      status: "received",
      delivery: "simulated",
    });
  });

  it.each([200, 422])(
    "says it went to the test inbox on a review site (receipt %i)",
    async (receiptStatus) => {
      vi.stubEnv("VERCEL_ENV", "preview");
      vi.stubEnv("EMAIL_MODE", "live");
      vi.stubEnv("RESEND_API_KEY", "sample");
      vi.stubEnv("ENQUIRY_TO_EMAIL", "test@example.com");
      vi.spyOn(console, "warn").mockImplementation(() => {});
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.resetModules();
      const { submitEnquiry: submit } =
        await import("@/app/(site)/contact/actions");
      const statuses = [200, receiptStatus];
      answerFetch(async () =>
        Response.json({}, { status: statuses.shift() ?? 500 }),
      );
      await expect(
        submit(fullEnquiry, crypto.randomUUID(), goodToken),
      ).resolves.toEqual({ status: "received", delivery: "test" });
    },
  );

  describe("live email delivery", () => {
    type Sent = { from: string; to: string; reply_to: string; subject: string };

    async function liveAction(statuses: number[], local = false) {
      const sent: { email: Sent; key: string | null }[] = [];
      for (const [name, value] of Object.entries({
        VERCEL_ENV: local ? "" : "production",
        VERCEL: local ? "" : "1",
        EMAIL_MODE: local ? "live" : "",
        TURNSTILE_SECRET_KEY: "0x-sample",
        UPSTASH_REDIS_REST_URL: "https://sample.upstash.test",
        UPSTASH_REDIS_REST_TOKEN: "sample",
        RESEND_API_KEY: "sample",
        ENQUIRY_TO_EMAIL: "intake@example.com",
        ENQUIRY_FROM_EMAIL: "website@mail.example.com",
      }))
        vi.stubEnv(name, value);
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.spyOn(console, "warn").mockImplementation(() => {});
      const kept = new Map<string, unknown>();
      vi.stubGlobal(
        "fetch",
        vi.fn(async (url: string | URL, init?: RequestInit) => {
          const body = JSON.parse(String(init?.body));
          if (String(url) === verifyUrl)
            return Response.json({ success: true });
          if (String(url).includes("upstash")) {
            const [[, key, value]] = body;
            if (value === 0) return Response.json([{}, { result: 1 }]);
            if (!kept.has(key)) kept.set(key, value);
            return Response.json([{}, { result: kept.get(key) }]);
          }
          const key = new Headers(init?.headers).get("idempotency-key");
          sent.push({ email: body, key });
          return Response.json({}, { status: statuses.shift() ?? 200 });
        }),
      );
      vi.resetModules();
      const { submitEnquiry: submit } =
        await import("@/app/(site)/contact/actions");
      return { submit, sent };
    }

    it.each([false, true])(
      "emails the firm, then the visitor, each able to reply (local: %s)",
      async (local) => {
        const { submit, sent } = await liveAction([], local);
        await expect(
          submit(fullEnquiry, submission, goodToken),
        ).resolves.toEqual({ status: "received", delivery: "live" });
        expect(sent.map(({ email }) => email.from)).toEqual(
          Array(2).fill("Dikko & Mahmoud <website@mail.example.com>"),
        );
        expect(sent.map(({ email }) => [email.to, email.reply_to])).toEqual([
          ["intake@example.com", fullEnquiry.email],
          [fullEnquiry.email, "intake@example.com"],
        ]);
      },
    );

    it("still succeeds when only the receipt fails", async () => {
      const { submit } = await liveAction([200, 422]);
      await expect(submit(fullEnquiry, submission, goodToken)).resolves.toEqual(
        { status: "received", delivery: "live" },
      );
    });

    it("never says received when the firm's email is refused", async () => {
      const { submit, sent } = await liveAction([403]);
      await expect(submit(fullEnquiry, submission, goodToken)).resolves.toEqual(
        { status: "failed" },
      );
      expect(sent).toHaveLength(1);
    });

    it("repeats the same email and key when a retry follows no answer", async () => {
      const { submit, sent } = await liveAction([500]);
      await expect(submit(fullEnquiry, submission, goodToken)).resolves.toEqual(
        { status: "uncertain" },
      );
      vi.stubEnv("ENQUIRY_TO_EMAIL", "changed@example.com");
      await expect(
        submit(fullEnquiry, submission, goodToken),
      ).resolves.toMatchObject({ status: "received" });
      expect(sent[1]).toEqual(sent[0]);
    });

    it("repeats the same receipt and key after the settings and CMS change", async () => {
      let published = { ...contact, email: "shown@example.com" };
      vi.doMock("@/lib/editor/site-content", () => ({
        readSiteContent: async () => ({
          settings: { contact: published },
          practices: [{ slug: fullEnquiry.practice, title: "Sample" }],
        }),
      }));
      const { submit, sent } = await liveAction([200, 500]);
      await submit(fullEnquiry, submission, goodToken);
      published = {
        ...contact,
        email: "changed@example.com",
        offices: contact.offices.slice(1),
      };
      vi.stubEnv("ENQUIRY_TO_EMAIL", "new-inbox@example.com");
      await submit(fullEnquiry, submission, goodToken);
      vi.doUnmock("@/lib/editor/site-content");

      const receipts = sent.filter(({ key }) => key?.startsWith("receipt-"));
      expect(receipts).toHaveLength(2);
      expect(receipts[1]).toEqual(receipts[0]);
      expect(receipts[0].email).toMatchObject({
        reply_to: "intake@example.com",
        text: expect.stringContaining("shown@example.com"),
      });
    });
  });

  it("still receives an enquiry while Sanity is down", async () => {
    vi.stubEnv("SANITY_CONTENT_MODE", "review");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(
      submitEnquiry(fullEnquiry, crypto.randomUUID(), goodToken),
    ).resolves.toEqual({
      status: "received",
      delivery: "simulated",
    });
    expect(error).toHaveBeenCalledWith(
      "Enquiry used the site's own contact details",
    );
    vi.unstubAllEnvs();
  });

  describe("about a practice that exists only in Sanity", () => {
    const enquiry = { ...fullEnquiry, practice: "sample-tax-disputes" };
    const sent: OutgoingEmail[] = [];

    async function submitWith(response: () => Promise<Response>) {
      vi.stubEnv("SANITY_CONTENT_MODE", "review");
      vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "sample");
      vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "review");
      vi.stubEnv("SANITY_API_READ_TOKEN", "sample");
      answerFetch(response);
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.resetModules();
      vi.doMock("@/lib/email/simulated-services", () => ({
        simulatedServices: () =>
          simulatedServices({ onAccept: (email) => sent.push(email) }),
      }));
      const { submitEnquiry: submit } =
        await import("@/app/(site)/contact/actions");
      return (input: unknown) => submit(input, crypto.randomUUID(), goodToken);
    }

    afterEach(() => {
      sent.length = 0;
      vi.doUnmock("@/lib/email/simulated-services");
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    });

    it("reaches the fallback inbox while Sanity is down", async () => {
      const submit = await submitWith(() =>
        Promise.reject(new Error("offline")),
      );
      await expect(submit(enquiry)).resolves.toMatchObject({
        status: "received",
      });
      expect(sent[0]).toMatchObject({
        to: contact.email,
        replyTo: enquiry.email,
        subject: "A legal matter · Sample tax disputes · Test Sender",
      });
      expect(sent[0].text).toContain("Sample tax disputes");
    });

    it("is still refused when the choice is not an address", async () => {
      const submit = await submitWith(() =>
        Promise.reject(new Error("offline")),
      );
      for (const practice of ["Visit example.com", "a".repeat(97), 7, null]) {
        await expect(submit({ ...enquiry, practice })).resolves.toEqual({
          status: "invalid",
        });
      }
      await expect(submit(null)).resolves.toEqual({ status: "invalid" });
      expect(sent).toEqual([]);
    });

    it("is refused when Sanity answers and does not list it", async () => {
      const submit = await submitWith(async () =>
        Response.json({ result: [] }),
      );
      await expect(submit(enquiry)).resolves.toEqual({ status: "invalid" });
      expect(sent).toEqual([]);
    });
  });

  it.each([
    ["", contact.email],
    ["intake@example.com", "intake@example.com"],
  ])(
    "shows the CMS email but never routes to it (setting: %j)",
    async (setting, inbox) => {
      const sent: OutgoingEmail[] = [];
      vi.stubEnv("ENQUIRY_TO_EMAIL", setting);
      vi.resetModules();
      vi.doMock("@/lib/email/simulated-services", () => ({
        simulatedServices: () =>
          simulatedServices({ onAccept: (email) => sent.push(email) }),
      }));
      vi.doMock("@/lib/editor/site-content", () => ({
        readSiteContent: async () => ({
          settings: { contact: { ...contact, email: "edited@example.com" } },
          practices: [{ slug: fullEnquiry.practice, title: "Sample" }],
        }),
      }));
      const { submitEnquiry: submit } =
        await import("@/app/(site)/contact/actions");
      await expect(
        submit(fullEnquiry, crypto.randomUUID(), goodToken),
      ).resolves.toMatchObject({ status: "received" });
      expect(sent.map((email) => [email.to, email.replyTo])).toEqual([
        [inbox, fullEnquiry.email],
        [fullEnquiry.email, inbox],
      ]);
      expect(sent[1].text).toContain("edited@example.com");
      vi.doUnmock("@/lib/email/simulated-services");
      vi.doUnmock("@/lib/editor/site-content");
    },
  );

  it("keeps an unconfirmed enquiry uncertain through a rate-limited retry", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.resetModules();
    const { submitEnquiry: submit } =
      await import("@/app/(site)/contact/actions");
    const slow = from(simulatedProblems.slow);

    const first = submit(slow, submission, goodToken);
    let answered = false;
    void first.finally(() => (answered = true));
    while (!answered) {
      await vi.advanceTimersByTimeAsync(deliveryTimeoutMs);
      await new Promise((resolve) => setImmediate(resolve));
    }
    const failure = failureAfter(null, statusOf(await first));
    expect(failure).toBe("uncertain");

    for (let n = 1; n < rateLimit.max; n++) {
      await submit(fullEnquiry, crypto.randomUUID(), goodToken);
    }
    const retry = await submit(slow, submission, goodToken);
    expect(retry).toEqual({ status: "limited" });
    expect(warn).toHaveBeenLastCalledWith("Enquiry refused: rate-limited");
    expect(failureAfter(failure, statusOf(retry))).toBe("uncertain");
  });

  it("logs a problem without the visitor's details", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(
      submitEnquiry(from(simulatedProblems.rejected), submission, goodToken),
    ).resolves.toEqual({ status: "failed" });
    await expect(
      submitEnquiry(fullEnquiry, submission, "wrong"),
    ).resolves.toEqual({ status: "unchecked" });
    await expect(
      submitEnquiry(
        from(simulatedProblems.receiptRejected),
        another,
        goodToken,
      ),
    ).resolves.toEqual({
      status: "received",
      delivery: "simulated",
    });
    const logged = JSON.stringify([...error.mock.calls, ...warn.mock.calls]);
    expect(logged).toContain("not delivered");
    expect(logged).not.toMatch(/example\.com|Test Sender|sample message/);
  });
});

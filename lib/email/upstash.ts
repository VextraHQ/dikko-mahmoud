import { createHash } from "node:crypto";
import type { EnquiryServices, FirstAttempt } from "@/lib/email/send-enquiry";
import { rateLimit } from "@/lib/email/simulated-services";

type Command = (string | number)[];

/** As long as Resend remembers an email's key. */
const attemptSeconds = 24 * 60 * 60;

export const hasUpstash = () =>
  Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
  );

/** Runs the commands together and returns the last one's answer. */
async function run(commands: Command[]) {
  if (!hasUpstash()) throw new Error("The Upstash settings are missing.");
  const response = await fetch(
    `${process.env.UPSTASH_REDIS_REST_URL}/multi-exec`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
      },
      body: JSON.stringify(commands),
      cache: "no-store",
    },
  );
  if (!response.ok) throw new Error("Upstash could not be reached.");
  const replies = (await response.json()) as
    { result?: unknown; error?: string }[] | { error: string };
  if (!Array.isArray(replies) || replies.some((reply) => reply.error))
    throw new Error("Upstash refused the request.");
  return replies.at(-1)?.result;
}

/** The rate limit and first attempts, shared by every server. */
export const upstashServices: Pick<
  EnquiryServices,
  "withinRateLimit" | "firstAttempt"
> = {
  async withinRateLimit(address) {
    const visitor = createHash("sha256").update(address).digest("hex");
    const key = `enquiry-visits:${visitor}`;
    const visits = await run([
      ["SET", key, 0, "EX", rateLimit.windowMs / 1000, "NX"],
      ["INCR", key],
    ]);
    if (typeof visits !== "number" || !Number.isInteger(visits) || visits < 1)
      throw new Error("Upstash did not count the visit.");
    return visits <= rateLimit.max;
  },

  async firstAttempt(id, attempt) {
    const key = `enquiry-attempt:${id}`;
    const saved = await run([
      ["SET", key, JSON.stringify(attempt), "EX", attemptSeconds, "NX"],
      ["GET", key],
    ]);
    if (typeof saved !== "string")
      throw new Error("Upstash did not keep the attempt.");
    return JSON.parse(saved) as FirstAttempt;
  },
};

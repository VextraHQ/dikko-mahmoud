import { z } from "zod";
import {
  enquiryErrors as errors,
  enquiryReasons,
  type EnquiryReasonId,
} from "@/content/contact-page";
import { practiceIndex } from "@/content/practice-index";

// The Contact form's rules, shared by the form (in the browser) and the
// Server Action (on the server), so both check exactly the same things.

// Zod otherwise tries to run generated code, which the security policy refuses.
z.config({ jitless: true });

const reasonIds = enquiryReasons.map((reason) => reason.id) as [
  EnquiryReasonId,
  ...EnquiryReasonId[],
];
const practiceSlugs = practiceIndex.map((practice) => practice.slug);

export const messageLimits = { min: 20, max: 2000 };

function reasonOf(input: unknown) {
  return typeof input === "object" && input !== null && "reason" in input
    ? input.reason
    : undefined;
}

function hasTopic(input: unknown) {
  const topic =
    typeof input === "object" && input !== null && "topic" in input
      ? input.topic
      : undefined;
  return typeof topic === "string" && topic.trim().length >= 2;
}

export const createEnquirySchema = (
  allowedPracticeSlugs: readonly string[] = practiceSlugs,
) =>
  z
    .object({
      reason: z.enum(reasonIds, {
        error: errors.reason,
      }),
      practice: z
        .string()
        .refine((slug) => slug === "" || allowedPracticeSlugs.includes(slug), {
          error: errors.practice,
        }),
      // Required only for "Something else" (see the refine below).
      topic: z.string().trim().max(120, errors.tooLong(120)),
      name: z.string().trim().min(2, errors.name).max(120, errors.tooLong(120)),
      email: z
        .string()
        .trim()
        .email(errors.email)
        .max(254, errors.tooLong(254)),
      phone: z
        .string()
        .trim()
        .max(60, errors.tooLong(60))
        // A person reads it, so two numbers or an extension are fine.
        .refine(
          (value) => value === "" || value.replace(/\D/g, "").length >= 7,
          { error: errors.phone },
        ),
      organisation: z.string().trim().max(160, errors.tooLong(160)),
      message: z
        .string()
        .trim()
        .min(messageLimits.min, errors.messageShort(messageLimits.min))
        .max(messageLimits.max, errors.tooLong(messageLimits.max)),
      // Hidden from people; bots that fill every field reveal themselves here.
      website: z.string().max(0),
    })
    // "Something else" needs a one-line topic. `when` runs this check even
    // while other fields still have errors, so every error shows at once. That
    // also means it can see malformed input (null, a missing topic), so it
    // reads carefully instead of assuming the shape.
    .refine((values) => hasTopic(values), {
      path: ["topic"],
      error: errors.topic,
      when: (payload) => reasonOf(payload.value) === "other",
    })
    // An area of law only applies to legal matters; a topic only to "other".
    .transform((values) => ({
      ...values,
      practice: values.reason === "legal" ? values.practice : "",
      topic: values.reason === "other" ? values.topic : "",
    }));

export const enquirySchema = createEnquirySchema();

export type EnquiryValues = z.input<typeof enquirySchema>;

export type Enquiry = z.output<typeof enquirySchema>;

export function emptyEnquiry(practice = ""): EnquiryValues {
  return {
    reason: (practice ? "legal" : "") as EnquiryReasonId,
    practice,
    topic: "",
    name: "",
    email: "",
    phone: "",
    organisation: "",
    message: "",
    website: "",
  };
}

/** A practice slug from the URL, kept only when it is in the catalogue. */
export function practiceFromQuery(
  value: string | string[] | undefined,
  allowedPracticeSlugs: readonly string[] = practiceSlugs,
) {
  const slug = Array.isArray(value) ? value[0] : value;
  return slug && allowedPracticeSlugs.includes(slug) ? slug : "";
}

/**
 * Why an enquiry was not received: a general problem, the spam check did not
 * finish, too many from one connection, or no answer from the provider.
 */
export type EnquiryFailure = "failed" | "unchecked" | "limited" | "uncertain";

/**
 * What to tell the visitor after an attempt that was not received. Once one
 * attempt may have arrived, a later refusal can't show that it didn't, so the
 * submission stays uncertain until it is confirmed.
 */
export function failureAfter(
  previous: EnquiryFailure | null,
  status: Exclude<EnquiryResult["status"], "received">,
): EnquiryFailure {
  if (previous === "uncertain") return "uncertain";
  return status === "invalid" ? "failed" : status;
}

/** The Server Action that receives the form. */
export type SubmitEnquiry = (
  values: unknown,
  submissionId: string,
  spamToken: string,
) => Promise<EnquiryResult>;

/** Really sent, not sent at all, or sent to the test inbox only. */
export type EnquiryDelivery =
  "live" | "simulated" | "test" | "test-without-receipt";

export type EnquiryResult =
  | { status: "received"; delivery: EnquiryDelivery }
  | { status: "invalid" }
  | { status: EnquiryFailure };

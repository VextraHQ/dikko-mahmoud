"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useHydrated } from "@/hooks/use-hydrated";
import { useTurnstile } from "@/hooks/use-turnstile";
import {
  emptyEnquiry,
  createEnquirySchema,
  failureAfter,
  type Enquiry,
  type EnquiryDelivery,
  type EnquiryFailure,
  type EnquiryValues,
  type SubmitEnquiry,
} from "@/lib/enquiry";
import { withTimeout } from "@/lib/with-timeout";

/** Longer than the server ever takes, so only a lost connection reaches it. */
const answerTimeoutMs = 60_000;

// The fields top to bottom, so a failed send focuses the first problem on
// screen (React Hook Form would use the order fields appeared, and the area
// of law and topic appear late).
const fieldOrder: (keyof EnquiryValues)[] = [
  "reason",
  "practice",
  "topic",
  "name",
  "email",
  "phone",
  "organisation",
  "message",
];

/**
 * State for the Contact form: field values and checks (React Hook Form with
 * the shared Zod schema), sending, the received confirmation and failure.
 * Checks run when a field is left, then as the visitor types. Entries stay
 * after a failure so a retry needs no retyping. `submit` is the Server
 * Action, passed in by the page.
 */
export function useEnquiryForm({
  practice,
  submit,
  practiceSlugs,
}: {
  practice: string;
  practiceSlugs?: string[];
  submit: SubmitEnquiry;
}) {
  const form = useForm<EnquiryValues, unknown, Enquiry>({
    resolver: zodResolver(createEnquirySchema(practiceSlugs)),
    defaultValues: emptyEnquiry(practice),
    mode: "onTouched",
    shouldFocusError: false,
  });
  const [failed, setFailed] = useState<EnquiryFailure | null>(null);
  // One ID per submission, ready before the first click so a double click
  // shares it. Kept for every retry, replaced once received or started again.
  const [submissionId, setSubmissionId] = useState(() => crypto.randomUUID());
  const [sent, setSent] = useState<{
    enquiry: Enquiry;
    delivery: EnquiryDelivery;
  } | null>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);
  const ready = useHydrated();
  const spamCheck = useTurnstile();
  const [askedToTick, setAskedToTick] = useState(false);

  // Move focus to the confirmation so screen readers announce the outcome
  // and keyboard users are not left on a button that no longer exists.
  useEffect(() => {
    if (!sent) return;
    confirmationRef.current?.focus({ preventScroll: true });
    confirmationRef.current?.scrollIntoView({
      block: "start",
      behavior: "instant",
    });
  }, [sent]);

  function fail(status: Parameters<typeof failureAfter>[1]) {
    setFailed((previous) => failureAfter(previous, status));
    spamCheck.start();
  }

  const onSubmit = form.handleSubmit(
    async (values) => {
      try {
        const token = await spamCheck.getToken();
        setAskedToTick(token === null);
        if (token === null) return;
        if (!token) return fail("unchecked");
        const result = await withTimeout(
          submit(values, submissionId, token),
          answerTimeoutMs,
        );
        if (result.status !== "received") return fail(result.status);
        setFailed(null);
        setSubmissionId(crypto.randomUUID());
        setSent({ enquiry: values, delivery: result.delivery });
      } catch {
        fail("uncertain");
      }
    },
    (errors) => {
      const first = fieldOrder.find((name) => errors[name]);
      if (first) return form.setFocus(first);
      // Only the hidden field is wrong: the browser may have filled it in.
      form.setValue("website", "");
      fail("failed");
    },
  );

  /** An area of law only applies to legal matters, so other reasons clear it. */
  function chooseReason(reason: string) {
    form.setValue("reason", reason as EnquiryValues["reason"], {
      shouldDirty: true,
      shouldValidate: true,
    });
    if (reason !== "legal") form.setValue("practice", "");
    if (reason !== "other") form.setValue("topic", "");
  }

  function startAgain() {
    form.reset(emptyEnquiry());
    setSent(null);
    setFailed(null);
    setSubmissionId(crypto.randomUUID());
  }

  const sending = form.formState.isSubmitting;

  return {
    form,
    ready,
    sending,
    failed: sending ? null : failed,
    sent,
    confirmationRef,
    spamCheckRef: spamCheck.containerRef,
    spamCheckBox: spamCheck.box,
    startSpamCheck: spamCheck.start,
    askedToTick: askedToTick && spamCheck.box === "tick",
    onSubmit,
    chooseReason,
    startAgain,
  };
}

"use client";

import { useSearchParams } from "next/navigation";
import { EnquiryForm } from "@/components/contact/enquiry-form";
import { practiceEnquiryOptions } from "@/content/practice-index";
import { practiceFromQuery, type EnquiryResult } from "@/lib/enquiry";

/**
 * The enquiry form for a visitor arriving from a practice page: it reads
 * `?practice=<slug>` from the address and preselects that area of law.
 *
 * Reading the address here, in the browser, lets the Contact page be built
 * once instead of on every visit. The page shows a plain `EnquiryForm` until
 * this has loaded (its Suspense fallback).
 */
export function EnquiryArrival({
  submitAction,
  practiceOptions = practiceEnquiryOptions,
  firmEmail,
}: {
  practiceOptions?: typeof practiceEnquiryOptions;
  firmEmail?: string;
  submitAction: (
    values: unknown,
    submissionId: string,
  ) => Promise<EnquiryResult>;
}) {
  const practice = practiceFromQuery(
    useSearchParams().get("practice") ?? undefined,
    practiceOptions.map((option) => option.value),
  );
  return (
    <EnquiryForm
      key={practice}
      practice={practice}
      arrivalLabel={
        practiceOptions.find((option) => option.value === practice)?.label
      }
      practiceOptions={practiceOptions}
      firmEmail={firmEmail}
      submitAction={submitAction}
    />
  );
}

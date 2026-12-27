"use client";

import { useRef, type ReactNode } from "react";
import { Controller, useWatch } from "react-hook-form";
import { SiteLink } from "@/components/layout/site-link";
import { ChoiceTiles } from "@/components/contact/choice-tiles";
import { underlineFieldClass } from "@/components/shared/filter-select";
import { EnquiryReceived } from "@/components/contact/enquiry-received";
import { ArrowButton } from "@/components/ui/arrow-button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useEnquiryForm } from "@/hooks/use-enquiry-form";
import { contact } from "@/content/contact";
import {
  enquiryForm as copy,
  enquiryReasons,
  organisationRecommendedFor,
  reasonCopy,
} from "@/content/contact-page";
import { practiceEnquiryOptions } from "@/content/practice-index";
import { messageLimits, type SubmitEnquiry } from "@/lib/enquiry";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const label = "text-secondary text-sm/6 font-semibold";
const quiet = "text-muted-foreground font-normal";

const reasonChoices = enquiryReasons.map((reason) => ({
  value: reason.id,
  label: reason.label,
  note: reason.note,
}));

/**
 * The Contact enquiry form. The reason comes first and decides the rest: the
 * area of law appears only for legal matters, and the message label follows
 * the reason. After sending, the form gives way to the confirmation.
 */
export function EnquiryForm({
  practice,
  arrivalLabel,
  practiceOptions = practiceEnquiryOptions,
  firmEmail = contact.email,
  submitAction,
}: {
  practice: string;
  arrivalLabel?: string;
  practiceOptions?: typeof practiceEnquiryOptions;
  firmEmail?: string;
  submitAction: SubmitEnquiry;
}) {
  const {
    form,
    ready,
    sending,
    failed,
    sent,
    confirmationRef,
    spamCheckRef,
    spamCheckBox,
    startSpamCheck,
    askedToTick,
    onSubmit,
    chooseReason,
    startAgain,
  } = useEnquiryForm({
    practice,
    submit: submitAction,
    practiceSlugs: practiceOptions.map((option) => option.value),
  });
  const [reason, chosenPractice, message] = useWatch({
    control: form.control,
    name: ["reason", "practice", "message"],
  });
  // Clearing the area of law removes the button that was pressed, so focus
  // moves back to the question instead of falling to the page body.
  const practiceRef = useRef<HTMLFieldSetElement>(null);
  const reasonText = reasonCopy(reason);

  if (sent) {
    return (
      <EnquiryReceived
        ref={confirmationRef}
        enquiry={sent.enquiry}
        delivery={sent.delivery}
        practiceLabel={
          practiceOptions.find(
            (option) => option.value === sent.enquiry.practice,
          )?.label
        }
        onStartAgain={startAgain}
      />
    );
  }

  return (
    <Form {...form}>
      {arrivalLabel && chosenPractice === practice && (
        <p className="text-secondary mt-5 rounded-lg bg-sky-50 px-4 py-3 text-sm/6">
          {copy.arrival(arrivalLabel)}
        </p>
      )}
      <form
        onSubmit={onSubmit}
        onFocusCapture={startSpamCheck}
        noValidate
        className="mt-8 grid grid-cols-1 gap-7"
      >
        <Controller
          control={form.control}
          name="reason"
          render={({ field, fieldState }) => (
            <ChoiceTiles
              name="reason"
              label={copy.reasonLegend}
              required
              legend={
                <>
                  {copy.reasonLegend} <Required />
                </>
              }
              choices={reasonChoices}
              value={field.value}
              onChange={chooseReason}
              onBlur={field.onBlur}
              placeholder={copy.reasonPlaceholder}
              variant="band"
              error={fieldState.error?.message}
              fieldsetRef={field.ref}
            />
          )}
        />

        {reason === "legal" && practiceOptions.length > 0 && (
          <Controller
            control={form.control}
            name="practice"
            render={({ field }) => (
              <div className="border-border motion-safe:animate-in motion-safe:fade-in border-t pt-6">
                <ChoiceTiles
                  name="practice"
                  label={`${copy.practiceLegend} ${copy.optional}`}
                  legend={
                    <>
                      {copy.practiceLegend}{" "}
                      <span className={quiet}>{copy.optional}</span>
                    </>
                  }
                  legendAction={
                    field.value ? (
                      <button
                        type="button"
                        onClick={() => {
                          field.onChange("");
                          practiceRef.current?.focus();
                        }}
                        className="text-primary min-h-8 text-[13px] font-semibold underline underline-offset-4"
                      >
                        {copy.clearChoice}
                      </button>
                    ) : undefined
                  }
                  hint={copy.practiceHint}
                  choices={practiceOptions}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder={copy.practicePlaceholder}
                  variant="index"
                  fieldsetRef={practiceRef}
                />
              </div>
            )}
          />
        )}

        {reason === "other" && (
          <div className="border-border motion-safe:animate-in motion-safe:fade-in border-t pt-6">
            <TextField name="topic" autoComplete="off" required />
          </div>
        )}

        <div className="grid gap-7 sm:grid-cols-2 sm:gap-6">
          <TextField name="name" autoComplete="name" required />
          <TextField name="email" type="email" autoComplete="email" required />
          <TextField name="phone" type="tel" autoComplete="tel" />
          <TextField
            name="organisation"
            autoComplete="organization"
            note={
              organisationRecommendedFor.some((id) => id === reason)
                ? copy.recommended
                : copy.optional
            }
          />
        </div>

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem className="gap-1">
              <div className="flex items-baseline justify-between gap-4">
                <FormLabel className={label}>
                  {reasonText.messageLabel} <Required />
                </FormLabel>
                <span
                  className={cn(
                    "text-xs/5 tabular-nums",
                    message.length > messageLimits.max
                      ? "text-destructive font-semibold"
                      : "text-muted-foreground",
                  )}
                >
                  {message.length} / {messageLimits.max}
                </span>
              </div>
              <FormControl>
                <Textarea
                  {...field}
                  aria-required
                  placeholder={reasonText.placeholder}
                  className="hover:border-primary/60 focus-visible:border-primary aria-invalid:border-destructive mt-1 min-h-40 rounded-xl border-slate-300 bg-slate-50 px-4 py-3 text-base/7 shadow-none transition-[border-color,box-shadow,background-color] duration-200 focus-visible:bg-white focus-visible:shadow-[inset_0_0_0_1px_var(--primary)] focus-visible:ring-0 focus-visible:outline-none! aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive)] aria-invalid:ring-0 forced-colors:focus-visible:outline-2!"
                />
              </FormControl>
              <p className="text-muted-foreground mt-1 text-[13px]/5">
                {copy.messageHint}
              </p>
              <FormMessage className="text-[13px]/5 font-medium" />
            </FormItem>
          )}
        />

        {/* Honeypot: hidden from people and screen readers, filled by bots. */}
        <div
          aria-hidden="true"
          className="absolute left-[-9999px] size-px overflow-hidden"
        >
          <label>
            Website
            <input
              {...form.register("website")}
              tabIndex={-1}
              autoComplete="off"
            />
          </label>
        </div>

        {failed && (
          <div
            role="alert"
            className="motion-safe:animate-message-in rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm/6 text-red-900"
          >
            <p className="text-destructive font-semibold">
              {copy.failures[failed].heading}
            </p>
            <p>
              {copy.failures[failed].text} {copy.detailsKept}
              {firmEmail && (
                <>
                  {" "}
                  {copy.emailInstead}{" "}
                  <a
                    href={`mailto:${firmEmail}`}
                    className="underline underline-offset-4"
                  >
                    {firmEmail}
                  </a>
                  .
                </>
              )}
            </p>
          </div>
        )}

        <p className="text-muted-foreground text-[13px]/5">
          {copy.notice.split(copy.privacyLink)[0]}
          <SiteLink
            href={routes.privacy}
            target="_blank"
            className="text-primary underline underline-offset-4"
          >
            {copy.privacyLink}
            <span className="sr-only"> {copy.newTab}</span>
          </SiteLink>
          {copy.notice.split(copy.privacyLink)[1]}
        </p>

        <div>
          <div
            ref={spamCheckRef}
            className={
              spamCheckBox === "hidden" ? "h-0 overflow-hidden" : "mb-5"
            }
          />
          {askedToTick && (
            <p
              role="alert"
              className="text-destructive -mt-2 mb-5 text-[13px]/5 font-medium"
            >
              {copy.tickFirst}
            </p>
          )}
          <ArrowButton
            type="submit"
            size="lg"
            disabled={!ready || sending}
            busy={sending}
          >
            {sending ? copy.sending : failed ? copy.retry : copy.send}
          </ArrowButton>
        </div>
      </form>
    </Form>
  );
}

function Required() {
  return (
    <span aria-hidden="true" className="text-primary">
      *
    </span>
  );
}

/** A labelled, underlined text field with its own error line. */
function TextField({
  name,
  type = "text",
  autoComplete,
  required,
  note,
}: {
  name: "topic" | "name" | "email" | "phone" | "organisation";
  type?: string;
  autoComplete: string;
  required?: boolean;
  note?: ReactNode;
}) {
  const field = copy[name];
  return (
    <FormField
      name={name}
      render={({ field: input }) => (
        <FormItem className="gap-1">
          <FormLabel className={label}>
            {field.label}{" "}
            {required ? (
              <Required />
            ) : (
              <span className={quiet}>{note ?? copy.optional}</span>
            )}
          </FormLabel>
          <FormControl>
            <Input
              {...input}
              type={type}
              autoComplete={autoComplete}
              aria-required={required}
              placeholder={field.placeholder}
              className={cn(underlineFieldClass, "px-0")}
            />
          </FormControl>
          <FormMessage className="text-[13px]/5 font-medium" />
        </FormItem>
      )}
    />
  );
}

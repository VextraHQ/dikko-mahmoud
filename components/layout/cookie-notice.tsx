"use client";

import { Analytics } from "@vercel/analytics/next";
import { SlidersHorizontal, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SiteLink } from "@/components/layout/site-link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Eyebrow } from "@/components/ui/eyebrow";
import { cookieNotice as copy } from "@/content/cookies";
import {
  useAnalyticsChoice,
  type AnalyticsChoice,
} from "@/hooks/use-analytics-choice";
import { routes } from "@/lib/routes";

const panelClass =
  "top-1/2 left-1/2 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-160 -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-white p-6 shadow-xl sm:p-12 print:hidden";

/**
 * Focus the panel when the user clicks on it.
 * @param event - The event object.
 */
function focusPanel(event: Event) {
  event.preventDefault();
  (event.currentTarget as HTMLElement).focus();
}

/**
 * The choices for the cookie notice.
 * @param title - The title of the cookie notice.
 * @param status - The status of the cookie notice.
 * @param onChoose - The function to call when the user chooses an option.
 * @param onReadPolicy - The function to call when the user reads the policy.
 */
function CookieChoices({
  title,
  status,
  onChoose,
  onReadPolicy,
}: {
  title: string;
  status?: string;
  onChoose: (choice: AnalyticsChoice) => void;
  onReadPolicy?: () => void;
}) {
  return (
    <>
      <Eyebrow>{copy.eyebrow}</Eyebrow>
      <DialogTitle className="text-secondary mt-3 font-serif text-[32px]/9.5 text-balance sm:text-[42px]/12">
        {title}
      </DialogTitle>
      <DialogDescription className="text-muted-foreground mt-4 text-[17px]/7 sm:mt-5 sm:text-lg/7.5">
        {copy.description}
      </DialogDescription>
      <SiteLink
        href={routes.cookies}
        onNavigate={onReadPolicy}
        className="text-secondary mt-3 inline-flex min-h-11 items-center text-base/6 font-semibold underline decoration-sky-300 underline-offset-6 hover:decoration-current"
      >
        {copy.policyLink}
      </SiteLink>
      {status && (
        <p className="text-secondary mt-3 rounded-xl bg-slate-50 px-4 py-3 text-base/6">
          {status}
        </p>
      )}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Button size="lg" onClick={() => onChoose("accepted")}>
          {copy.accept}
        </Button>
        <Button size="lg" onClick={() => onChoose("declined")}>
          {copy.decline}
        </Button>
      </div>
    </>
  );
}

/**
 * Asks once, on the first visit, and starts analytics only after a yes. The
 * privacy pages stay readable before anyone answers.
 */
export function CookieNotice() {
  const pathname = usePathname();
  const { choice, choose } = useAnalyticsChoice();
  const isPrivacyPage = [routes.cookies, routes.privacy].some(
    (route) => route === pathname,
  );
  return (
    <>
      <Dialog open={choice === "none" && !isPrivacyPage}>
        <DialogContent className={panelClass} onOpenAutoFocus={focusPanel}>
          <CookieChoices title={copy.title} onChoose={choose} />
        </DialogContent>
      </Dialog>
      {choice === "accepted" && <Analytics />}
    </>
  );
}

/** The footer button that reopens the choice. */
export function CookieSettings({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const { choice, choose } = useAnalyticsChoice();
  const close = () => setOpen(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={className}>
          <SlidersHorizontal
            aria-hidden="true"
            strokeWidth={1.5}
            className="size-4 shrink-0"
          />
          {copy.settings}
        </button>
      </DialogTrigger>
      <DialogContent className={panelClass} onOpenAutoFocus={focusPanel}>
        <CookieChoices
          title={copy.settings}
          status={choice === "unknown" ? undefined : copy.currentChoice[choice]}
          onReadPolicy={close}
          onChoose={(next) => {
            choose(next);
            close();
          }}
        />
        <DialogClose asChild>
          <Button
            variant="muted"
            size="icon"
            aria-label={copy.close}
            className="absolute top-4 right-4 sm:top-6 sm:right-6"
          >
            <X aria-hidden="true" strokeWidth={1.5} />
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

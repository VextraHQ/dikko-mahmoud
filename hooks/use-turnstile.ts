"use client";

import { useEffect, useRef, useState } from "react";
import { turnstileSiteKey } from "@/lib/email/turnstile";
import { withTimeout } from "@/lib/with-timeout";

type Turnstile = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      size: "flexible";
      theme: "light";
      appearance: "interaction-only";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
      "before-interactive-callback": () => void;
    },
  ) => string;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const scriptUrl =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** How long Send waits for a check that is still running. */
const checkTimeoutMs = 15_000;

/** What the visitor sees: nothing, a box to tick, or the ticked box. */
export type SpamCheckBox = "hidden" | "tick" | "ticked";

function loadTurnstile() {
  return new Promise<Turnstile>((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const script = document.createElement("script");
    script.src = scriptUrl;
    const fail = () => {
      script.remove();
      reject(new Error("Turnstile did not load."));
    };
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : fail();
    script.onerror = fail;
    document.head.append(script);
  });
}

/**
 * Cloudflare's spam check. `start` runs it while the visitor fills in the
 * form, so it is usually done before Send. Most visitors see nothing; if
 * Cloudflare is unsure, its box appears in the container.
 */
export function useTurnstile() {
  const containerRef = useRef<HTMLDivElement>(null);
  const running = useRef<Promise<() => void> | null>(null);
  const token = useRef("");
  const needsTick = useRef(false);
  // Set while Send waits: a token, "" for a failed check, null for a tick.
  const answer = useRef<((result: string | null) => void) | null>(null);
  const [box, setBox] = useState<SpamCheckBox>("hidden");

  async function run() {
    const turnstile = await loadTurnstile();
    const container = containerRef.current;
    if (!container) throw new Error("The form is no longer on the page.");
    const widgetId = turnstile.render(container, {
      sitekey: turnstileSiteKey(),
      size: "flexible",
      theme: "light",
      appearance: "interaction-only",
      callback: (value) => {
        token.current = value;
        needsTick.current = false;
        setBox((current) => (current === "hidden" ? current : "ticked"));
        answer.current?.(value);
      },
      "expired-callback": () => {
        token.current = "";
      },
      "error-callback": () => answer.current?.(""),
      "before-interactive-callback": () => {
        needsTick.current = true;
        setBox("tick");
        answer.current?.(null);
      },
    });
    return () => turnstile.remove(widgetId);
  }

  function start() {
    if (running.current) return;
    running.current = run();
    running.current.catch(() => {
      running.current = null;
      answer.current?.("");
    });
  }

  function stop() {
    running.current?.then((remove) => remove()).catch(() => {});
    running.current = null;
    token.current = "";
    needsTick.current = false;
    setBox("hidden");
  }

  /**
   * A single-use token, an empty one when the check didn't finish, or null
   * when the visitor has to tick the box first.
   */
  async function getToken() {
    start();
    if (needsTick.current) return null;
    const waiting = new Promise<string | null>((resolve) => {
      answer.current = resolve;
    });
    const result =
      token.current ||
      (await withTimeout(waiting, checkTimeoutMs).catch(() => ""));
    answer.current = null;
    if (result !== null) stop();
    return result;
  }

  useEffect(
    () => () => {
      running.current?.then((remove) => remove()).catch(() => {});
      running.current = null;
    },
    [],
  );

  return { containerRef, box, start, getToken };
}

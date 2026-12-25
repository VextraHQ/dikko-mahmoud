"use client";

import { useRef } from "react";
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
      "error-callback": () => void;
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

const loadTimeoutMs = 10_000;

/** Long enough for a visitor who is asked to tick the box. */
const checkTimeoutMs = 60_000;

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
 * Cloudflare's spam check, run when the form is sent. Most visitors see
 * nothing; if Cloudflare is unsure, its box appears in the container.
 */
export function useTurnstile() {
  const containerRef = useRef<HTMLDivElement>(null);

  async function check() {
    const turnstile = await withTimeout(loadTurnstile(), loadTimeoutMs);
    const container = containerRef.current;
    if (!container) throw new Error("The form is no longer on the page.");
    let widgetId = "";
    try {
      const token = new Promise<string>((resolve, reject) => {
        widgetId = turnstile.render(container, {
          sitekey: turnstileSiteKey(),
          size: "flexible",
          theme: "light",
          appearance: "interaction-only",
          callback: resolve,
          "error-callback": () => reject(new Error("The check failed.")),
        });
      });
      return await withTimeout(token, checkTimeoutMs);
    } finally {
      if (widgetId) turnstile.remove(widgetId);
    }
  }

  /** A single-use token, or an empty one that the server will refuse. */
  const getToken = () => check().catch(() => "");

  return { containerRef, getToken };
}

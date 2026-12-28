"use client";

import { useSyncExternalStore } from "react";

export type AnalyticsChoice = "accepted" | "declined";

const storageKey = "dm-analytics-choice";
const listeners = new Set<() => void>();
// The latest choice when the browser could not save it. It beats a saved one.
let unsavedChoice: AnalyticsChoice | null = null;

function read(): AnalyticsChoice | "none" {
  if (unsavedChoice) return unsavedChoice;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "accepted" || saved === "declined") return saved;
  } catch {}
  return "none";
}

function subscribe(listener: () => void) {
  const readOtherTab = ({ key }: StorageEvent) => {
    if (key === storageKey) unsavedChoice = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", readOtherTab);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", readOtherTab);
  };
}

/** So an old yes cannot come back when the page is reloaded. */
function forgetSavedChoice() {
  try {
    localStorage.removeItem(storageKey);
  } catch {}
}

function choose(choice: AnalyticsChoice) {
  try {
    localStorage.setItem(storageKey, choice);
    unsavedChoice = null;
  } catch {
    unsavedChoice = choice;
    forgetSavedChoice();
  }
  listeners.forEach((listener) => listener());
}

/**
 * The visitor's answer about analytics, shared by every open tab. It is
 * "unknown" on the server, so the notice never flashes for someone who has
 * already answered.
 */
export function useAnalyticsChoice() {
  const choice = useSyncExternalStore(
    subscribe,
    read,
    () => "unknown" as const,
  );
  return { choice, choose };
}

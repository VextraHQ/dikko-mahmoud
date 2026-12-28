import { readFileSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:3100";
const channel = process.env.CI ? undefined : "chrome";

// Every setting is emptied for the build and the server, so these tests use the
// content in the code and never reach a real service.
const settingNames = readFileSync(".env.example", "utf8").matchAll(/^(\w+)=/gm);
const emptySettings = Object.fromEntries(
  Array.from(settingNames, ([, name]) => [name, ""]),
);

export default defineConfig({
  testDir: "tests/browser",
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL,
    channel,
    trace: "retain-on-failure",
    storageState: {
      cookies: [],
      origins: [
        {
          origin: baseURL,
          localStorage: [{ name: "dm-analytics-choice", value: "declined" }],
        },
      ],
    },
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], channel },
    },
    { name: "phone", use: { ...devices["Pixel 7"], channel } },
  ],
  webServer: {
    command: "pnpm build && pnpm exec next start -p 3100",
    url: baseURL,
    env: emptySettings,
    timeout: 300_000,
  },
});

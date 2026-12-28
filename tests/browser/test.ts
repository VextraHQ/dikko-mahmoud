import { expect, test as base } from "@playwright/test";

/** Every test also fails if a page loads something the security policy refuses. */
export const test = base.extend<{ policyCheck: void }>({
  policyCheck: [
    async ({ page }, use) => {
      const refusals: string[] = [];
      page.on("console", (message) => {
        if (message.text().includes("Content Security Policy"))
          refusals.push(message.text());
      });
      await use();
      expect(refusals).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

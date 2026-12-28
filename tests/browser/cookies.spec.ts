import type { Page } from "@playwright/test";
import { cookieNotice as copy } from "@/content/cookies";
import { routes } from "@/lib/routes";
import { expect, test } from "./test";

test.use({ storageState: { cookies: [], origins: [] } });

/** Counts loads of the analytics script, which only Vercel serves. */
async function watchAnalytics(page: Page) {
  const loads: string[] = [];
  await page.route("**/_vercel/insights/**", (route) => {
    loads.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  return loads;
}

const notice = (page: Page) => page.getByRole("dialog", { name: copy.title });
const settings = (page: Page) =>
  page.getByRole("dialog", { name: copy.settings });
const pageViews = (page: Page) =>
  page.evaluate(() => (window as { vaq?: unknown[] }).vaq?.length ?? 0);

test("analytics waits for a yes and stops when it is withdrawn", async ({
  page,
}) => {
  const loads = await watchAnalytics(page);
  await page.goto(routes.home);
  await expect(notice(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(notice(page)).toBeVisible();
  expect(loads).toHaveLength(0);

  await page.getByRole("button", { name: copy.accept }).click();
  await expect(notice(page)).toBeHidden();
  await expect.poll(() => loads.length).toBe(1);

  await page.getByRole("button", { name: copy.settings }).click();
  await expect(settings(page)).toContainText(copy.currentChoice.accepted);
  await page.getByRole("button", { name: copy.decline }).click();
  await expect(settings(page)).toBeHidden();
  await expect(page.getByRole("button", { name: copy.settings })).toBeFocused();

  const viewsBefore = await pageViews(page);
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Terms of use" })
    .click();
  await expect(page).toHaveURL(routes.terms);
  expect(await pageViews(page)).toBe(viewsBefore);

  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(notice(page)).toBeHidden();
  expect(loads).toHaveLength(1);
});

test("a withdrawal the browser cannot save still stops analytics", async ({
  page,
}) => {
  const loads = await watchAnalytics(page);
  await page.goto(routes.home);
  await page.getByRole("button", { name: copy.accept }).click();
  await expect.poll(() => loads.length).toBe(1);

  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage is full", "QuotaExceededError");
    };
  });
  await page.getByRole("button", { name: copy.settings }).click();
  await page.getByRole("button", { name: copy.decline }).click();
  await expect(settings(page)).toBeHidden();

  const viewsBefore = await pageViews(page);
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Terms of use" })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Terms of Use" }),
  ).toBeVisible();
  expect(await pageViews(page)).toBe(viewsBefore);
  await page.getByRole("button", { name: copy.settings }).click();
  await expect(settings(page)).toContainText(copy.currentChoice.declined);

  await page.reload();
  await expect(notice(page)).toBeVisible();
  expect(loads).toHaveLength(1);
});

test("declining is remembered and nothing is counted", async ({ page }) => {
  const loads = await watchAnalytics(page);
  await page.goto(routes.contact);
  await page.getByRole("button", { name: copy.decline }).click();
  await page.reload();
  await page.getByRole("button", { name: copy.settings }).click();
  await expect(settings(page)).toContainText(copy.currentChoice.declined);
  await page.getByRole("button", { name: copy.close }).click();
  await expect(settings(page)).toBeHidden();
  expect(loads).toHaveLength(0);
});

test("the Cookie Policy can be read before choosing", async ({ page }) => {
  await page.goto(routes.home);
  await page.getByRole("link", { name: copy.policyLink }).click();
  await expect(page).toHaveURL(routes.cookies);
  await expect(
    page.getByRole("heading", { level: 1, name: "Cookie Policy" }),
  ).toBeVisible();
  await expect(notice(page)).toBeHidden();

  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Terms of use" })
    .click();
  await expect(notice(page)).toBeVisible();
});

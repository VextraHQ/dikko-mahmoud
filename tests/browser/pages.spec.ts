import {
  contactOffices,
  enquiryErrors,
  enquiryForm,
} from "@/content/contact-page";
import { insightsCopy } from "@/content/insight-copy";
import { people } from "@/content/people";
import { routes } from "@/lib/routes";
import { expect, test } from "./test";

test("Home opens and leads to the firm's pages", async ({ page }) => {
  await page.goto(routes.home);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "The firm", exact: true })
    .click();
  await expect(page).toHaveURL(routes.firm);
});

test("People opens a lawyer's profile", async ({ page }) => {
  const person = people.find(({ slug }) => slug === "aminu-sadauki")!;
  await page.goto(routes.people);
  await page
    .getByRole("main")
    .getByRole("link", { name: person.name })
    .first()
    .click();
  await expect(page).toHaveURL(routes.person(person.slug));
  await expect(page.getByRole("dialog")).toContainText(person.name);

  await page.reload();
  await expect(
    page.getByRole("heading", { level: 1, name: person.name }),
  ).toBeVisible();
});

test("Insights finds an article and opens it", async ({ page }) => {
  await page.goto(routes.insights);
  const search = page.getByRole("searchbox", {
    name: insightsCopy.searchLabel,
  });
  await search.fill("patent registration");
  await search.press("Enter");
  await expect(page).toHaveURL(/q=patent/);
  await page
    .getByRole("main")
    .getByRole("link", { name: "Patent registration in Nigeria" })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: /Patent registration/ }),
  ).toBeVisible();
});

test("Contact names what is missing, then sends a test enquiry", async ({
  page,
  isMobile,
}) => {
  await page.goto(routes.contact);
  const send = page.getByRole("button", { name: enquiryForm.send });
  await send.click();
  await expect(page.getByText(enquiryErrors.reason)).toBeVisible();
  await expect(page.getByText(enquiryErrors.email)).toBeVisible();

  if (isMobile) {
    await page
      .getByRole("combobox", { name: enquiryForm.reasonLegend })
      .click();
    await page.getByRole("option", { name: "Media or speaking" }).click();
  } else {
    await page.locator("label", { hasText: "Media or speaking" }).click();
  }
  await page.getByLabel(enquiryForm.name.label).fill("Sample Visitor");
  await page.getByLabel(enquiryForm.email.label).fill("sample@example.com");
  await page
    .getByLabel("About your request")
    .fill("A sample message from the browser tests.");
  await send.click();
  await expect(
    page.getByText(enquiryForm.received.testNotes.simulated),
  ).toBeVisible({ timeout: 20_000 });

  const menu = await page.locator("header").first().boundingBox();
  const received = await page
    .getByText(enquiryForm.received.eyebrow)
    .boundingBox();
  expect(received!.y).toBeGreaterThan(menu!.y + menu!.height);
});

test("a map loads from Google only when it is asked for", async ({ page }) => {
  await page.route("https://www.google.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "Map" }),
  );
  await page.goto(routes.contact);
  const maps = page.locator('iframe[src*="google.com"]');
  await expect(maps).toHaveCount(0);
  await page
    .getByRole("button", { name: contactOffices.showMapLabel("Abuja") })
    .click();
  await expect(maps).toHaveCount(1);
});

# Careers (`/careers`)

**Status: on hold at the firm's request, confirmed on 24 November 2026.
A design is available; the route remains unbuilt and hidden. Retain the scope
record, but exclude Careers from the current launch dependencies unless the
firm explicitly asks to resume it.**

## What exists today

- The address is reserved as `routes.careers` in `lib/routes.ts`.
- It is not in `launchedRoutes`, so any link to it shows the "being prepared"
  notice instead of navigating.
- Careers is hidden from the header, the mobile menu and the footer
  (`content/navigation.ts`, `content/footer.ts`) until the page is ready.

## Needed before building

1. Obtain an explicit instruction from the firm to resume Careers, then review
   the supplied design against its recruitment-process response.
2. From the firm: whether it lists open roles, takes general applications, or
   both; who receives applications; and the wording about the firm as a place
   to work.
3. Confirm the application email address or external application link. The
   proposal provides an introduction and CMS-managed vacancies that can open
   and close. Applicant tracking, CV uploads and screening are outside that
   agreed scope and require a separate decision.

## When it is built

- Add the route in `app/(site)/careers/`, its copy in `content/`, and its path
  to `launchedRoutes`.
- Re-add the Careers link in `content/navigation.ts` and `content/footer.ts`.
- Replace this file with the page's spec, in the same shape as
  `routes/contact.md`.

# Delivery plan and Claude handoff

15 December 2026

## How we work

| Owner  | Responsibility                                                                                                                                                                                  |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hassan | Select the next batch and authorise Claude to start. Resolve scope and firm decisions. Accept the batch and approve any commit, merge, provider connection or release.                          |
| Claude | Implement one authorised batch. Verify it in the relevant entry points, update the checklist and log, and hand back the exact changes, test results and open items.                             |
| Codex  | Write the task and acceptance checks, then review independently against the actual changes. Reproduce the main scenario, identify issues with file references and give Hassan a recommendation. |

The cycle is **scope → implementation → independent review → Hassan’s
decision**. Claude fixes review findings in the same batch. Hassan can collect
firm inputs and Codex can prepare the next brief while implementation runs.
Keep one implementation owner for each set of files, especially the shared
checklist and log.

### Review order

1. **People, Offices and Practices.** Prove that local editor references drive
   the existing People directory and its office filter. The prompt below
   covers this batch.
2. **Enquiry templates and submission outcomes.** Build the internal message
   and visitor receipt against fake delivery and guard responses. Keep actual
   email delivery for the authorised provider checkpoint. This can be a
   separate approved batch with its own code if Hassan wants parallel work.
3. **Remaining editorial content.** Use a field inventory to agree what staff
   edit in the CMS. Extend the agreed page fields, FAQ, settings and other
   approved models in small batches with fixtures, image guidance and clear
   empty states. Keep Careers and Awards on hold.
4. **Authorised staging and release.** With firm-owned access, prove Studio
   roles, preview, publication, assets and enquiry delivery. Add approved
   content and photos as each batch arrives. Verify the agreed release
   content, redirects, accessibility, performance, recovery and launch gates.
   Hand over accounts, source and guides, then record editor training and
   acceptance. The [delivery checklist](../../handover-checklist.md) tracks
   completion and external dependencies.

## Paste-ready prompt for Claude

Implement **one local batch** for Dikko & Mahmoud in
`/Users/nabeelhassan/Desktop/dikko-mahmoud`. Hassan is the orchestrator and
approval owner. You implement and verify. Codex independently reviews your
diff after you hand it back. Finish this batch before starting the next one.

### Start from the actual checkout

- Read `AGENTS.md`, the roadmap, client alignment, handover checklist,
  [People route contract](../../routes/people.md), [Sanity plan](../../integrations/sanity.md),
  workflow/testing docs and the applicable repository rules. Read the
  installed Next.js guide if a route, rendering boundary or framework API
  changes.
- Record the working directory, branch, base commit and starting status. Look
  for the local Insights batch and the pending Awards hold. Preserve them and
  other existing work, including untracked files. Identify the files or
  hunks you add so Codex can distinguish your work from the existing diff.
- Use an isolated branch from the reviewed baseline if Hassan has prepared
  one. Otherwise use the supplied checkout and keep the batch easy to
  identify in the diff. Branch switching, committing, pushing and opening a PR
  follow Hassan’s separate Git instructions.

### The scenario

A staff editor selects an office and a practice by name on a sample profile.
The person appears under the matching filters in the existing People
directory. The profile stays visible when the office assignment is blank, and
the directory shows no Office control when there are no eligible office
assignments. Exercise the scenario with test fixtures. The existing four
profiles keep their current data and routes.

### Implement

1. **Define the local editor model.** Add just enough of the Person, Office and
   Practice schemas to express the directory fields and references. Match the
   `person` and `practice` targets used by the Insights schema. Reuse the
   existing practice catalogue and existing office records as the local
   source, with stable IDs for references. Model office assignments as
   optional references so the local model handles zero or more. The directory
   control selects one office. Keep office contact values in their existing
   home and describe how Settings can refer to the same offices later.
2. **Make editing understandable.** Follow the iProduce Africa Studio patterns
   in `/Users/nabeelhassan/Desktop/iproduce-africa/sanity/`.
   Use plain labels, group related fields, show readable reference labels
   and give fields descriptions that say where the data appears, which
   fields may be left blank and what to check. For example, “Choose an office
   only after the assignment is confirmed. A blank office keeps the person
   in the directory.” Build a clear local schema/fixture walkthrough. The
   live Studio registration and editor roles remain open for the authorised
   setup.
3. **Connect only the directory.** Resolve references in the existing server
   data boundary. Extend the existing URL filter and toolbar with an Office
   control. Derive options from the eligible roster before filtering, so
   selecting another filter does not remove the selected office option.
   Preserve search, role, practice, keyboard use, clear/reset, the
   leadership feature and existing profile navigation. Keep the form and
   visual treatment in the approved layout. Keep the CMS out of client
   components.
4. **Keep the release boundaries.** The existing roster has no confirmed
   office assignments. Keep synthetic people and assignments in test
   fixtures. Keep the no-index preview, approved-record and withheld-record
   rules. Keep firm publication approval distinct from CMS draft and
   published state. Preserve fixed routes, the homepage visual hold and existing Insights,
   Selected matters, Careers and Awards behaviour. Keep provider access,
   migrations, full profile/practice content, a new position taxonomy,
   enquiry work, deployment and client communication for later authorised
   batches.

Likely touch points are `sanity/`, the People data model, the existing office
catalogue and directory files under `lib/people/`, `components/people/` and
`hooks/use-people-filters.ts`, plus relevant fixture tests. Keep profile
templates, the Contact UI and Insights rendering in their current scope.
Call out any shared file changes in the handoff.

### Acceptance and evidence

- Prove that valid references resolve to stable IDs and labels. Missing,
  deleted or unknown references leave the person’s eligible record usable and
  create no bogus office option. A withheld or otherwise ineligible profile
  contributes no filter option. Exercise an unassigned profile.
- Combine office with search, role and practice. Exercise a pasteable
  `?office=` URL, an unknown office value, clear/reset and back/forward.
  Preserve the unfiltered leadership feature and the current URL contract for
  other filters. Cover the new rules in the existing directory tests.
- Check the live local route with the current roster and the Office control
  with test data. Use an isolated browser or test harness for fixture
  interactions. Check a narrow and desktop viewport, keyboard selection
  and readable labels. Record exactly which scenario and surface you checked,
  including any environment limitation.
- Run `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`,
  `pnpm build` and `git diff --check`. Record actual outcomes. If the
  baseline has a failure, provide the evidence and identify whether the new
  change is affected.
- Update `docs/routes/people.md` and the relevant Sanity/architecture
  reference where behaviour or ownership changes. Update the two relevant
  checklist items with the implementation and fixture results, and leave
  actual roster assignments, live Studio work and the wider CMS migration
  open. Append a dated entry to `docs/implementation-log.md` and link any
  checked item to its evidence.

### Hand back to Hassan and Codex

Use this short format.

- **Before and after** — one plain-language description of the scenario.
- **Review location** — checkout path, branch, starting base and current
  commit if applicable. List the files and shared-file hunks added in this
  batch. If work is in another checkout, give its exact path and reviewable
  diff or commit.
- **Checks** — exact commands and results, plus how to reproduce the main
  directory scenario and what you observed in the browser or fixture harness.
- **Docs** — checklist items and log entry updated.
- **Still open** — missing firm inputs, live verification, decisions or
  blockers. Say whether the batch is ready for independent review.

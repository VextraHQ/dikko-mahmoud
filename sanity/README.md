# Local Insights editor model

[`insights-schema.ts`](insights-schema.ts) defines the article fields, image
and download fields, and the ordered Home Insights selection for Studio.
People and practices use local reference fixtures during this pass.

## Walk through the fixture

1. Start the site with `pnpm dev` and open the featured Insights card on Home.
2. Find the same corporate-decisions article in the Insights archive. Open it
   and use the sample TXT download below the article content.
3. To try an edit, change the title in
   [the fixture](../content/insight-editor-fixture.ts). Home, the archive and the
   detail page read the same title. Removing the optional `attachment` field
   hides the link. Restore the fixture after the exercise.
4. Run `pnpm exec vitest run tests/insights-editor.test.ts` to check both
   attachment states, reference resolution and the separation between draft and
   approved public reads.

The fixture is available in the existing no-index preview. The site
has no Studio route, configured project or CMS credentials. The live setup
includes the fixed Home selection document, editor access, published and
authenticated preview reads, asset access and revalidation. See
[the integration plan](../docs/integrations/sanity.md).

# Local People editor model

[`people-schema.ts`](people-schema.ts) defines the `person`, `office` and
`practice` documents with only the fields the People directory reads. The
existing practice catalogue and office records are the reference targets
(`practice-<slug>`, `office-<id>`), so references keep working when a name
changes.

The person form has three groups:

- **Directory card:** name as shown, profile address, position title,
  directory group and initials. The profile address, like an office or
  practice key, can't change once published; the field explains why.
- **Practices and offices:** reference pickers that show the practice or
  office name. Both may be left blank; a blank office keeps the person in the
  directory. Choose one only after the firm confirms the assignment.
- **Firm approval:** Pending, Approved or Withheld. Publishing in the Studio
  never makes a pending or withheld person public; withheld people add no
  filter options.

## Walk through the fixture

The real roster has no confirmed office assignments, so the sample people live
in [the test fixture](../tests/fixtures/people-editor.ts) and never render on
the site.

1. Read the fixture. The Abuja person has an office and a practice; the Kano
   person has a draft that moves them to Abuja; others have a blank office, a
   deleted or unknown reference, a withheld record or a pending record.
2. Run `pnpm exec vitest run tests/people-directory.test.ts`. The "office
   references from the editor model" tests check the resolved labels, the
   office options, draft versus approval and combined filters.
3. To try an edit, change an office reference in the fixture (for example
   `office-kano` to `office-lagos`) and run the tests again: the office assertions
   fail and show the changed options and results. Restore the fixture
   afterwards.
4. Open `/people` with `pnpm dev`. With the real roster there is no Office
   control, and `/people?office=abuja` drops the unknown office from the URL.

Registering these schemas in a Studio, editor roles, and the profile,
portrait and contact fields belong to the authorised CMS setup.

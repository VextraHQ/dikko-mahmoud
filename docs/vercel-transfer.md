# Moving the Vercel project to Vextra

**Status: planned, nothing moved.** Hassan's personal Vercel team (Hobby) holds the
project today. Checked against Vercel's
[transfer guide](https://vercel.com/docs/projects/transferring-projects) on
25 December 2026.

The transfer keeps deployments, environment settings, the GitHub link, security
settings and Web Analytics. Logs, usage history and integrations don't move. It takes up
to ten minutes, without downtime. Don't push or edit settings while it runs.

## Before

- [ ] Create or join Vextra's Vercel team, with a payment method. Hassan must own the
      current team and be a member of the new one.
- [ ] Choose the plan. A Hobby team can't deploy from a private GitHub organisation
      repository, and can only roll back to the previous release.
- [ ] **Access protection:** choose **All Deployments**. `dikko-mahmoud.vercel.app` is
      public today, and Standard Protection would leave it that way. All Deployments
      works on every plan and needn't wait for the transfer.
- [ ] Note the current settings: production branch (`main`), protection, and the six
      Sanity settings, which exist only for the `feat/sanity-cms` branch.
- [ ] Check that the secret values are also stored safely outside Vercel.
- [ ] Agree a quiet time with no pushes, content edits or client review.

## Move

- [ ] Vercel → project **Settings → General → Transfer Project**. Keep the project name.

## After

- [ ] **Access protection:** open every address signed out. Each must ask for a login.
- [ ] **Reviewers:** give Mustapha and the firm's reviewers access again if they lost it.
- [ ] **GitHub:** check that Vercel's GitHub app can read `VextraHQ/dikko-mahmoud` and
      that a push to `feat/sanity-cms` deploys. Only then make the repository private, and
      only on a Pro team. Check another push deploys.
- [ ] **Environment settings:** confirm all six are still there, on the same branch.
- [ ] **Review links:** branch addresses contain the team's name, so expect new ones. Test
      the old links, then update `roadmap.md` and `environment.md` and send the firm the
      new ones.
- [ ] **Sanity CORS:** add the new review address, with credentials allowed. Keep the old
      one until everything below passes.
- [ ] **Draft preview:** sign in at `/admin` on the new address, open a draft in Website
      preview, then use Leave preview.
- [ ] **Webhook:** change **Protected review website refresh** to the new address, ending
      `/api/sanity/revalidate`. Check that the `x-vercel-protection-bypass` value still
      works. Publish and unpublish a sample: Sanity must show a 200 response and the page
      must change.
- [ ] **This computer:** link the project folder to the new team.
- [ ] Remove the old CORS address and any access nobody needs.

## Rollback

- **The move fails:** transfer the project back the same way. The old review address, CORS
  entry and webhook must still exist, so remove them last.
- **A release fails:** use Vercel's Instant Rollback. It doesn't restore Sanity content or
  environment settings.
- **Sanity:** its project and datasets aren't part of this move, so content stays as it is.

The firm's domain, live settings and final ownership are separate:
[handover checklist](handover-checklist.md) section 7.

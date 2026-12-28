# Moving the Vercel project to Vextra

Hassan transferred the existing project to [Vextra](https://vercel.com/vextra1/dikko-mahmoud).
The [28 December check](implementation-log.md#2026-12-28--vercel-transfer-check-and-cookie-policy-proposal)
confirmed the project ID stayed the same. See the [roadmap](roadmap.md) for the
current review links and Vercel's [transfer guide](https://vercel.com/docs/projects/transferring-projects)
for the transfer procedure.

## After

- [x] **Access protection:** the main address, old partner profile, review site,
      Contact, `/admin` and both deployment URLs required login after transfer.
      Keep all deployments protected until launch approval.
- [x] **Environment settings:** all six Sanity settings are still scoped to
      Preview on `feat/sanity-cms`. Names and scope were checked without revealing values.
- [x] **This computer:** relinked to `vextra1/dikko-mahmoud` on 28 December. The
      project ID is unchanged.
- [ ] **Recovery:** confirm secure backup of the settings and recovery contacts.
- [ ] **Reviewers:** give Mustapha and the firm's reviewers access again if they lost it.
- [ ] **GitHub:** verify an authorised branch push deploys to Vextra. Confirm
      [private repository support](https://vercel.com/docs/git) and author access
      before making the repository private with Hassan's approval. Retest deployment.
- [ ] **Review links:** after the next push, check which branch address serves
      the new commit. The inherited alias still contains the previous team name.
      If it changes, update the roadmap, environment guide and reviewer links.
- [ ] **Sanity CORS:** if the address changes, allow the new origin with credentials.
      Keep the current one until the replacement passes all checks.
- [ ] **Draft preview:** sign in at `/admin` on the verified address, open a draft in Website
      preview, then use Leave preview.
- [ ] **Webhook:** verify **Protected review website refresh** points to the current address, ending
      `/api/sanity/revalidate`. Check that the `x-vercel-protection-bypass` value still
      works. Publish and unpublish a sample: Sanity must show a 200 response and the page
      must change.
- [ ] Remove any superseded CORS addresses and unused access after verification.

## Rollback

- **The move fails:** transfer the project back the same way. The old review address, CORS
  entry and webhook must still exist, so remove them last.
- **A release fails:** use Vercel's Instant Rollback. It doesn't restore Sanity content or
  environment settings.
- **Sanity:** its project and datasets aren't part of this move, so content stays as it is.

The firm's domain, live settings and final ownership are separate:
[handover checklist](handover-checklist.md) section 7.

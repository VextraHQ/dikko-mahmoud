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
- [x] **GitHub:** a branch push deploys to Vextra (28 December).
- [ ] **Private repository, if wanted later:** confirm
      [private repository support](https://vercel.com/docs/git) and author access
      before making the repository private with Hassan's approval. Retest deployment.
- [x] **Review links:** the address changed. The [roadmap](roadmap.md#review-sites) has the
      new one; the old one still served the previous deployment on 28 December.
- [x] **Sanity CORS:** the new address is allowed with credentials and the old one removed
      (28 December).
- [x] **Draft preview:** a sample written at `/admin` on the new address showed in Website
      preview, stayed hidden from visitors and went after Leave preview (28 December).
- [x] **Webhook:** **Protected review website refresh** points to the new address, with its
      filter, projection and header unchanged. Publishing and deleting a sample FAQ each
      gave a 200 response and changed the page (28 December).
- [ ] Remove unused access after verification. Hassan to decide whether
      `https://dikkoandmahmoud.com`, which still serves the old website, and
      `https://dikko-mahmoud.vercel.app` should stay in Sanity's CORS origins before launch.

## Rollback

- **The move fails:** transfer the project back the same way. The old review address, CORS
  entry and webhook must still exist, so remove them last.
- **A release fails:** use Vercel's Instant Rollback. It doesn't restore Sanity content or
  environment settings.
- **Sanity:** its project and datasets aren't part of this move, so content stays as it is.

The firm's domain, live settings and final ownership are separate:
[handover checklist](handover-checklist.md) section 7.

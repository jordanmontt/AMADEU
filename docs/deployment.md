# Deployment

How the site is published, the one-time steps that need the Foundation's accounts ([ADR 0056](adr/0056-deployment-pipeline-and-hosting-files.md)), and what is still open for the developer.

## How a change reaches the site

1. A change lands on `main`, from a merged pull request or a save in the admin.
2. CI runs the checks, the unit and content tests, the build, and the E2E tests in Chromium, Firefox and WebKit.
3. If everything passed, the `deploy` job builds the site with the production settings and publishes it to Cloudflare Pages, in 5 to 10 minutes from the push. If anything failed, nothing is published and the previous site stays online.

A failure blocks every later change too, including the Foundation's edits, until it is fixed, and **nobody at the Foundation is told** (see open items). On 2026-11-28 the editor's first edits blocked publishing for about two hours: an unused image ([ADR 0062](adr/0062-unused-media-files-are-pending-tasks.md)) and an image path the panel wrote wrong ([ADR 0063](adr/0063-image-paths-through-an-alias.md)). To see why a change did not reach the site, open the failed run under **Actions** on GitHub.

## One-time setup

Each step needs an account that belongs to the Foundation ([ADR 0020](adr/0020-foundation-owned-accounts.md)).

**Who does what.** The developer (Sebastián Jordán) does every technical step below, signed in with the Foundation's accounts. The Foundation provides the decisions and the information that only it has: the domain, the editors' names and emails, and the YouTube links of the videos. Its list is [pendientes-de-la-fundacion.md](pendientes-de-la-fundacion.md).

**Until the domain is bought**, the site runs on the Pages project's free address, `https://<project>.pages.dev`, with `SITE_URL` set to it.

**Status on 2026-11-28 (evening):**

| Step | Status |
|---|---|
| 1. Cloudflare Pages | Done. Project `marcelo-de-urioste`, https://marcelo-de-urioste.pages.dev/. The token, account id, project and `SITE_URL` are set in GitHub, and CI publishes every push to `main`. `main` is not protected yet. |
| 2. Admin login | Done. Worker `marcelo-de-urioste-admin`, GitHub App installed on this repository only, first admin account created ([admin-login/README.md](../admin-login/README.md)). The editor Oscar has been editing in the panel since 2026-11-28; his saves appear in Git as commits by "Oscar". |
| 3. GoatCounter | Not started. |
| 4. Domain | Waiting for the Foundation. |

### 1. Cloudflare Pages

1. In the Foundation's Cloudflare account, create a Pages project with **direct upload**, not connected to Git. Its name gives the prototype's address, `https://<name>.pages.dev`.
2. Create an API token with the permission **Account › Cloudflare Pages › Edit**, for that account only.
3. In the GitHub repository, under **Settings › Secrets and variables › Actions**:
   - secrets: `CLOUDFLARE_API_TOKEN` (the token) and `CLOUDFLARE_ACCOUNT_ID` (shown on the account's home page);
   - variables: `CLOUDFLARE_PAGES_PROJECT` (the project's name) and `SITE_URL` (`https://<name>.pages.dev/`, later the domain).
4. Protect `main`: **Settings › Branches**, require the CI checks to pass before merging (RT-57).

The next push to `main` publishes the site.

### 2. Admin login (Sveltia CMS Additions)

The Worker lives in [`admin-login/`](../admin-login/README.md), which has the commands to deploy it, set its admin secret and run the setup wizard ([ADR 0059](adr/0059-admin-login-with-additions.md)). `public/admin/config.yml` points to it with `auth_type: additions` and `base_url`. Add each editor under **Administración › Usuarios** with the role **Editor**; the **Administrador** role is only for the developer.

Before relying on it, check by hand the two things ADR 0055 leaves open: the value stored for an uploaded audio file, and for a relation to a section. Save one of each in the panel and read the commit it makes.

### 3. Visit statistics (GoatCounter)

Create the site at [goatcounter.com](https://www.goatcounter.com) with the Foundation's email, make its dashboard public, and set the repository variable `GOATCOUNTER_CODE` to its code (the `<code>` of `<code>.goatcounter.com`).

### 4. Domain

When the Foundation has its domain, attach it to the Pages project as a custom domain and change `SITE_URL`. The book's QR code must point to `<domain>/sangre-y-sueno/?ref=qr` and never change (RF-60, RF-61).

## Open items for the developer

What is still open on 2026-11-30, most urgent first. The Foundation's own list is [pendientes-de-la-fundacion.md](pendientes-de-la-fundacion.md).

1. **Play the audio on a phone** ([ADR 0064](adr/0064-audio-answered-in-parts.md)). On Android, in Chrome and in Firefox, play a recording and drag the player's position: it must jump there. Rafo checks the same on his iPhone ([pendientes-de-la-fundacion.md](pendientes-de-la-fundacion.md)). Checked so far only with `wrangler pages dev` and Chromium on a computer.
2. **Check the image fix in the live panel** ([ADR 0063](adr/0063-image-paths-through-an-alias.md)). Oscar's last saves (2026-11-28, before the fix) still show the bug: `bc1dc77` stored `/src/content/media/images/cuadro-10.webp`. No save since then picked an image, and the panel needs a sign-in an agent cannot do. Signed in, open an image entry, pick an existing image, save, and read the commit: the value must be `'@media/images/<file>'`. Also check that the thumbnails still show in the image list and in the picker. If they do not, Sveltia does not resolve the `@` public path for previews; see the ADR's alternatives.
3. **Check the two values ADR 0055 left open:** the value stored for an uploaded audio file, and for a relation to a section. Save one of each in the panel and read the commit.
4. **Tell the Foundation when a change does not publish.** A failed check stops publishing silently (above). Options to decide: GitHub's failure emails to someone at the Foundation, a status line on `/admin/pendientes/` (it can only show the last successful build), or fewer checks that block. Undecided.
5. **Rotate the admin login's `ADMIN_SECRET`.** Its value was shown in a terminal that an agent read on 2026-11-28. Steps in [admin-login/README.md](../admin-login/README.md).
6. **Admin accounts.** Remove or rename the first admin account, "oscar", if not done yet (usernames cannot change, so rename means a new account), and give each Foundation editor the **Editor** role, not **Administrador**.
7. **Protect `main`** with a ruleset that requires the CI checks (step 1.4, RT-57). Careful: a rule that requires status checks rejects any commit pushed straight to `main`, and the panel saves straight to `main` (RT-35). The panel's sign-in must be allowed to bypass the rule, or every save fails.
8. **RF-70 decision.** A change takes 5 to 10 minutes to publish, not the 1 to 2 the requirement says. Change the requirement or speed up CI ([tests/requirements/coverage.test.ts](../tests/requirements/coverage.test.ts) notes it). Measured on 2026-11-30 (run of PR #37): 5½ minutes from push to live. Re-encoding the seven long recordings took 80 of the build's 110 seconds, twice per push; since [ADR 0067](adr/0067-keep-re-encoded-audio-between-builds.md) the copies are kept between runs. Measured after it (rerun of the PR #38 merge, copies stored): 4¼ minutes, with the build down from 110 to 30 seconds. What is left: the end-to-end tests, 2½ minutes for WebKit including about 1 minute of set-up, then the publish job, about 1½ minutes. Reaching 1 to 2 minutes would mean publishing before the end-to-end tests finish, which RT-57 forbids.
9. **Upstream issue to Sveltia** (only if the user decides to open it): picking an existing image stores the global `public_folder` whatever the field says. The candidate is in `docs/upstream-issues.md`. If Sveltia fixes it, ADR 0063 can stay as it is; nothing depends on the bug.
10. **Preview deployments for pull requests**, once the site is stable: each pull request published at its own address, so the Foundation can try a change before it reaches `main`. While in development, everything goes straight to `main` (decided 2026-11-30).
11. **Later, with the Foundation:** GoatCounter (step 3), the domain (step 4), the book's QR code (only once the domain is final), and one place for the digital archive's masters.


# Deployment

How the site is published, the one-time steps that need the Foundation's accounts ([ADR 0056](adr/0056-deployment-pipeline-and-hosting-files.md)), and what is still open for the developer.

## How a change reaches the site

1. A change lands on `main`, from a merged pull request or a save in the admin.
2. CI runs the checks, the unit and content tests, the build, and the E2E tests in Chromium, Firefox and WebKit.
3. If everything passed, the `deploy` job builds the site with the production settings and publishes it to Cloudflare Pages, about 4 minutes after the push. If anything failed, nothing is published and the previous site stays online.

A failure blocks every later change too, including the Foundation's edits, until it is fixed, and people are told in two ways ([ADR 0068](adr/0068-tell-people-when-a-change-is-not-published.md)): `/admin/pendientes/` says that the last change was not published, and an email goes to the addresses of step 5. On 2026-11-28 the editor's first edits blocked publishing for about two hours: an unused image ([ADR 0062](adr/0062-unused-media-files-are-pending-tasks.md)) and an image path the panel wrote wrong ([ADR 0063](adr/0063-image-paths-through-an-alias.md)). To see why a change did not reach the site, open the failed run under **Actions** on GitHub.

## One-time setup

Each step needs an account that belongs to the Foundation ([ADR 0020](adr/0020-foundation-owned-accounts.md)).

**Who does what.** The developer (Sebastián Jordán) does every technical step below, signed in with the Foundation's accounts. The Foundation provides the decisions and the information that only it has: the domain, the editors' names and emails, and the YouTube links of the videos. Its list is [pendientes-de-la-fundacion.md](pendientes-de-la-fundacion.md).

**Until the domain is bought**, the site runs on the Pages project's free address, `https://<project>.pages.dev`, with `SITE_URL` set to it.

**Status on 2026-12-11:**

| Step | Status |
|---|---|
| 1. Cloudflare Pages | Done. Project `marcelo-de-urioste`, https://marcelo-de-urioste.pages.dev/. The token, account id, project and `SITE_URL` are set in GitHub, and CI publishes every push to `main`. `main` is not protected yet. |
| 2. Admin login | Done. Worker `marcelo-de-urioste-admin`, GitHub App installed on this repository only, first admin account created ([admin-login/README.md](../admin-login/README.md)). The editor Oscar has been editing in the panel since 2026-11-28; his saves appear in Git as commits by "Oscar". |
| 3. GoatCounter | Not started. |
| 4. Domain | Waiting for the Foundation. |
| 5. Email notices | Built on 2026-12-11. The Gmail account and the three secrets are missing. |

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

The values the panel stores were checked on 2026-12-11 with this configuration and the same Sveltia version (5.0.3), on Sveltia's `test-repo` backend, which needs no sign-in. Picking an existing image stores `'@media/images/<file>'` and the thumbnails show ([ADR 0063](adr/0063-image-paths-through-an-alias.md)); an uploaded audio file stores its bare file name; a section stores its id. Those are the two values [ADR 0055](adr/0055-admin-panel-configuration.md) left open.

### 3. Visit statistics (GoatCounter)

Create the site at [goatcounter.com](https://www.goatcounter.com) with the Foundation's email, make its dashboard public, and set the repository variable `GOATCOUNTER_CODE` to its code (the `<code>` of `<code>.goatcounter.com`).

### 4. Domain

When the Foundation has its domain, attach it to the Pages project as a custom domain and change `SITE_URL`. The book's QR code must point to `<domain>/sangre-y-sueno/?ref=qr` and never change (RF-60, RF-61).

### 5. Email notices

The email sent when a change saved in the panel is not published ([ADR 0068](adr/0068-tell-people-when-a-change-is-not-published.md)). It is sent from a Gmail account, better one made only for this than a personal one: its app password, kept in GitHub, also allows reading that account's mail. The same account can also be one of the recipients. A free Proton address (`@proton.me`) cannot send it: Proton allows sending from programs only with a paid plan and an address on one's own domain ([Proton's SMTP page](https://proton.me/support/smtp-submission), read on 2026-12-12). It can receive it.

1. In that Google account, turn on **2-Step Verification**, then create an **app password** at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
2. In the GitHub repository, under **Settings › Secrets and variables › Actions › Secrets**, create:
   - `MAIL_USER`: the Gmail address that sends the emails;
   - `MAIL_PASSWORD`: the app password, not the account's password;
   - `MAIL_RECIPIENTS`: the addresses that receive the emails, one per line.
3. Try it: **Actions › Publication notice › Run workflow**. Everyone on the list gets a test email.

**To change who gets the emails,** edit `MAIL_RECIPIENTS` and write the whole list again: GitHub does not show the current one. Then send a test email. The text of the emails is in `scripts/lib/publication-notice.ts`.

## Open items for the developer

What is still open on 2026-12-11, most urgent first. The Foundation's own list is [pendientes-de-la-fundacion.md](pendientes-de-la-fundacion.md).

1. **Set up the email notices** (step 5): the Gmail account, its app password and the list of addresses.
2. **RF-70 decision.** A change takes about 4 minutes to publish, not the 1 to 2 the requirement says. Change the requirement or speed up CI ([tests/requirements/coverage.test.ts](../tests/requirements/coverage.test.ts) notes it). Measured on 2026-11-30 (run of PR #37): 5½ minutes from push to live. Re-encoding the seven long recordings took 80 of the build's 110 seconds, twice per push; since [ADR 0067](adr/0067-keep-re-encoded-audio-between-builds.md) the copies are kept between runs. Measured after it (rerun of the PR #38 merge, copies stored): 4¼ minutes, with the build down from 110 to 30 seconds. What is left: the end-to-end tests, 2½ minutes for WebKit including about 1 minute of set-up, then the publish job, about 1½ minutes. Reaching 1 to 2 minutes would mean publishing before the end-to-end tests finish, which RT-57 forbids.
3. **Rotate the admin login's `ADMIN_SECRET`.** Its value was shown in a terminal that an agent read on 2026-11-28. Not urgent, but the previous value is needed to do it: see [admin-login/README.md](../admin-login/README.md#change-the-admin-secret).
4. **Admin accounts.** Remove or rename the first admin account, "oscar", if not done yet (usernames cannot change, so rename means a new account), and give each Foundation editor the **Editor** role, not **Administrador**.
5. **Protect `main`, once the site is stable** (decided 2026-12-11: not while in development). A ruleset that requires the CI checks (step 1.4, RT-57) rejects any commit pushed straight to `main`, and the panel saves straight to `main` (RT-35). The panel's sign-in must be allowed to bypass the rule, or every save fails.
6. **Preview deployments for pull requests**, once the site is stable: each pull request published at its own address, so the Foundation can try a change before it reaches `main`. While in development, everything goes straight to `main` (decided 2026-11-30).
7. **Update Sveltia and remove the image path workaround**, once the site is stable (decided 2026-12-12). Sveltia 5.7.3 fixed the bug behind [ADR 0063](adr/0063-image-paths-through-an-alias.md) ([sveltia/sveltia-cms#1239](https://github.com/sveltia/sveltia-cms/issues/1239)): picking an existing image now stores the path with the field's own `public_folder`. Checked on 2026-12-12 with 5.7.3 and a minimal configuration, not yet with ours. The panel runs 5.0.3.
   - Update the version in `public/admin/index.html` and check the real panel: sign-in, saving, and picking and uploading images and audio.
   - Give the image field its own folder again (`../media/images`) in `public/admin/config.yml`.
   - Change the artworks from `@media/images/<file>` back to `../media/images/<file>`, in the content, the test fixtures and `scripts/lib/import-artworks.ts`.
   - Remove the `@media` alias and whatever depends on it (`astro.config.mjs`, `src/content.config.ts`, `src/lib/content/media-files.ts`), with their tests.
   - Write a new ADR that supersedes 0063, and delete the entry from [upstream-issues.md](upstream-issues.md).
8. **Later, with the Foundation:** GoatCounter (step 3), the domain (step 4), the book's QR code (only once the domain is final), and one place for the digital archive's masters.

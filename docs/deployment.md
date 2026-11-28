# Deployment

How the site is published, and the one-time steps that need the Foundation's accounts ([ADR 0056](adr/0056-deployment-pipeline-and-hosting-files.md)). Until they are done, CI checks every change but publishes nothing.

## How a change reaches the site

1. A change lands on `main`, from a merged pull request or a save in the admin.
2. CI runs the checks, the unit and content tests, the build, and the E2E tests in Chromium, Firefox and WebKit.
3. If everything passed, the `deploy` job builds the site with the production settings and publishes it to Cloudflare Pages. If anything failed, nothing is published and the previous site stays online.

## One-time setup

Each step needs an account that belongs to the Foundation ([ADR 0020](adr/0020-foundation-owned-accounts.md)).

**Who does what.** The developer (Sebastián Jordán) does every technical step below, signed in with the Foundation's accounts. The Foundation provides the decisions and the information that only it has: the domain, the editors' names and emails, and the YouTube links of the videos. Its list is [pendientes-de-la-fundacion.md](pendientes-de-la-fundacion.md).

**Until the domain is bought**, the site runs on the Pages project's free address, `https://<project>.pages.dev`, with `SITE_URL` set to it.

**Status on 2026-11-28:**

| Step | Status |
|---|---|
| 1. Cloudflare Pages | Done. Project `marcelo-de-urioste`, https://marcelo-de-urioste.pages.dev/. The token, account id, project and `SITE_URL` are set in GitHub, and CI publishes every push to `main`. `main` is not protected yet. |
| 2. Admin login | Done. Worker `marcelo-de-urioste-admin`, GitHub App installed on this repository only, first admin account created ([admin-login/README.md](../admin-login/README.md)). |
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

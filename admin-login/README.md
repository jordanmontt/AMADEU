# Admin login (Sveltia CMS Additions)

The admin panel's login: usernames and passwords for the Foundation's editors, and the GitHub App that turns each save into a commit on `main` ([ADR 0059](../docs/adr/0059-admin-login-with-additions.md)). It is [Sveltia CMS Additions](https://github.com/sveltia/sveltia-cms-additions), deployed as the Cloudflare Worker `marcelo-de-urioste-admin` on the Foundation's account, from Sveltia's template (`templates/cloudflare`) with only its name changed. Its data (users, sessions, the GitHub App's key) lives in the Worker's Durable Object, not in this repository.

Address: https://marcelo-de-urioste-admin.marcelo-de-urioste-admin.workers.dev (the `base_url` in `public/admin/config.yml`).

## Deploy or update

Signed in to the Foundation's Cloudflare account (`npx wrangler login`):

```bash
cd admin-login
npm install
npx wrangler deploy
```

To update, change the version of `@sveltia/cms-additions` in `package.json` after reading its release notes, then deploy again. Keep `wrangler.jsonc` as Sveltia publishes it.

## First setup (once)

1. Set the admin secret, at least 32 characters, and keep it in a password manager: `openssl rand -base64 32`, then `npx wrangler secret put ADMIN_SECRET` (it asks for the value).
2. Open the panel, `https://<site>/admin/`, choose **Use Admin Secret** and follow the wizard: it creates the first admin account, adds the site's domain, and creates the GitHub App. Install the app on **Only select repositories**: `jordanmontt/AMADEU`.
3. In **Administration › Domains**, keep only the site's exact host names, never a wildcard on `*.pages.dev`.
4. Add each editor in **Administration › Users › Add User**: username, name, role **editor**, no GitHub username. The panel shows a temporary password once; give it to the person, who chooses their own at first sign-in.
5. Protect `main` on GitHub with a ruleset that blocks force pushes and deletions, with the app not on the bypass list.

## Change the admin secret

Have the current secret at hand before starting: it also locks the Worker's encryption key. After the secret changes, nobody can sign in until the key is unlocked with the previous one (`rewrapDataKey` in `@sveltia/cms-additions`). Without the previous secret the key must be replaced, which deletes everything encrypted with it, including the GitHub App's private key.

1. Set the new one: `npx wrangler secret put ADMIN_SECRET`, at least 32 characters, saved in the password manager beside the old one.
2. Open the panel, choose **Usar la clave secreta de administración** with the new secret, and give the previous one when it asks for it.
3. Sign in with a username and password to check that it works, and only then forget the old secret.

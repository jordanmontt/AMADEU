# 0059. Admin login with Sveltia CMS Additions; Sveltia 5, in Spanish

- **Status:** Accepted
- **Date:** 2026-11-28
- **Requirements:** RF-65, RF-66

## Context

The Foundation's editors are not technical and have no GitHub accounts. They must sign in with a username and a password ([ADR 0029](0029-admin-username-password.md)), from any browser, Firefox included. Until now the panel only worked with "Work with Local Repository", which Firefox does not support.

The panel also showed in English or French. Sveltia ignores the `locale` option of its configuration and follows the browser's language.

## Decision

- **Login:** Sveltia CMS Additions 1.0.2, deployed from Sveltia's template as the Worker `marcelo-de-urioste-admin` on the Foundation's Cloudflare account (`admin-login/`). Editors get a username and a temporary password. Their saves are commits to `main` through the site's GitHub App, and CI checks and publishes them.
- **Sveltia CMS 5.0.3**, its first stable release. Additions needs 0.271 or later. The breaking changes of 5.0 rename options this configuration does not use.
- **Spanish:** `public/admin/preferences.js` runs before Sveltia. It stores `es-ES` as the panel's language in Sveltia's settings (`localStorage`, key `sveltia-cms.prefs`) unless the person chose another one. This relies on how Sveltia stores its settings, so a test runs the script, and a feature request for a configurable language is logged upstream.
- **Helper pages:** read-only pages under `/admin/`, like Pendientes, show what Sveltia cannot: thumbnails of the images, the recordings with a player, the texts in order. Each links to the entry in Sveltia. Building our own admin was considered and left for later, once the Foundation has used this one.

## Consequences

- The panel works in any current browser, with the Foundation's accounts only.
- The language preset can break silently if Sveltia changes how it stores settings. Its test only checks our script, so check the language by hand after each Sveltia update.
- The admin secret and the users live in the Worker, outside the repository. Losing the secret means starting the setup over.

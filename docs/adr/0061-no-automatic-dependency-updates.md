# 0061. No automatic dependency updates

- **Status:** Accepted
- **Date:** 2026-11-28
- **Requirements:** RT-57

## Context

Dependabot was opening a pull request every week for each new version of the project's tools: Astro, the tests, the CI actions. The site is static, so an outdated build tool does not expose its visitors. The pieces that matter for security are updated by hand after reading their release notes:
- Sveltia CMS, the admin panel ([ADR 0055](0055-admin-panel-configuration.md));
- Sveltia CMS Additions, the admin login ([ADR 0059](0059-admin-login-with-additions.md));
- Wrangler, which publishes the site.

## Decision

No bot opens pull requests to update dependencies. The developer updates them by hand, on purpose, a few times a year, and whenever a security advisory affects the admin, its login or the publishing.

## Consequences

- No pull request reaches the repository unless a person opened it.
- Updates pile up between reviews. Each one is a larger step, made knowingly, with the full test suite.
- GitHub warns months ahead before it retires an old version of an action, and that warning is when to update it.

# 0068. Editors are told when a change is not published

- **Status:** Accepted
- **Date:** 2026-12-11
- **Requirements:** RF-74, RF-75, RT-35, RT-57

## Context

A failed check stops publishing (RF-71), and every later change with it. Nobody was told: the panel saves as a GitHub App, so GitHub's failure emails go to a bot. On 2026-11-28 the editor's changes were blocked for two hours without anyone knowing. The developer asked for a notice in the panel and an email to the editor, with addresses that are easy to change and can be several.

## Decision

- **In the panel.** `/admin/pendientes/` shows whether the last change was published. The browser asks GitHub's public API for the last CI run on `main` (`src/lib/publication.ts`, `src/components/admin/publication-status.ts`), so it is always current, although the page itself is static. While a change is being published it asks again every minute.
- **By email.** When CI fails on `main` for a save from the panel, the job `notice` of `ci.yml` calls `publication-notice.yml`, which sends an email through a Gmail account with Nodemailer (`scripts/notices/send.ts`). A developer's own push sends none: GitHub already emails its author.
- **The addresses are the repository secret `MAIL_RECIPIENTS`**, one per line. Changing them needs no change to the code and no new publication. Running the workflow by hand sends a test email.

## Consequences

- The email needs a Gmail account with an app password, set up once ([deployment.md](../deployment.md), step 5). It costs nothing. Until the three secrets exist, the email job fails and says which one is missing; publishing is not affected.
- GitHub does not show the current value of a secret, so changing the list means writing it again in full.
- GitHub's public API allows 60 questions an hour per connection without signing in. Beyond that, or if the repository becomes private, the panel says that it could not check.

## Rejected alternatives

- **The addresses in a file of the repository or in the panel:** the repository is public, so anyone could read them.
- **A repository variable:** it can be read back, but GitHub prints it in the CI log, which is public.
- **A mail service (Resend, Mailgun…):** another account, and a domain of our own, which the Foundation does not have yet.
- **A GitHub issue that emails the developer:** the developer can be in `MAIL_RECIPIENTS` instead.

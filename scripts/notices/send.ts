/**
 * Emails the people in MAIL_RECIPIENTS that a change was not published, or a test (RF-75,
 * ADR 0068). Run by .github/workflows/publication-notice.yml, which sets the environment.
 * Usage: npx tsx scripts/notices/send.ts <failure|test>
 */
import { createTransport } from 'nodemailer';
import { failureNotice, recipientsIn, testNotice } from '../lib/publication-notice';

/** A setting of the repository (docs/deployment.md, step 5). */
function setting(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === '') {
    console.error(`${name} is not set: no email sent (see docs/deployment.md, step 5).`);
    process.exit(1);
  }
  return value;
}

const [kind] = process.argv.slice(2);
if (kind !== 'failure' && kind !== 'test') {
  console.error('Usage: npx tsx scripts/notices/send.ts <failure|test>');
  process.exit(1);
}

const recipients = recipientsIn(setting('MAIL_RECIPIENTS'));
// GitHub hides the secret as a whole; an error could name one address of it.
for (const address of recipients) {
  console.log(`::add-mask::${address}`);
}
const notice =
  kind === 'test'
    ? testNotice()
    : failureNotice({
        change: setting('CHANGE'),
        runUrl: setting('RUN_URL'),
        siteUrl: setting('SITE_URL'),
      });
const account = setting('MAIL_USER');
const mail = createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: { user: account, pass: setting('MAIL_PASSWORD') },
});
const { rejected } = await mail.sendMail({
  from: { name: 'Archivo Marcelo de Urioste', address: account },
  to: recipients,
  ...notice,
});
if (rejected.length > 0) {
  console.error(`Not sent to ${rejected.length} of ${recipients.length} addresses.`);
  process.exit(1);
}
console.log(`Email sent to ${recipients.length} addresses.`);

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  passwordResetEmail,
  verificationEmail,
} from '../auth/mail/auth-emails.js';
import { reminderEmail } from '../reminders/mail/reminder-emails.js';
import { MAIL_LOGO_CID } from '../constants/index.js';
import { MAIL_LOGO_PATH } from './email-layout.js';

/**
 * Writes each email as HTML under var/mail-preview/ (`npm run mail:preview`). The
 * `cid:` logo becomes a data URI, since browsers can't resolve `cid:`.
 */
const SAMPLE_CODE = '482915';
const OUT_DIR = join(process.cwd(), 'var/mail-preview');

const logo = `data:image/png;base64,${readFileSync(MAIL_LOGO_PATH).toString('base64')}`;
mkdirSync(OUT_DIR, { recursive: true });

const previews = {
  'verification.html': verificationEmail(SAMPLE_CODE),
  'password-reset.html': passwordResetEmail(SAMPLE_CODE),
  'todo-reminder.html': reminderEmail({
    title: 'Pay rent',
    description: 'Bank transfer to the landlord.',
    due: new Date(Date.now() + 3_600_000),
    timeZone: 'Asia/Kolkata',
  }),
};
for (const [file, email] of Object.entries(previews)) {
  const page = email.html.value.replaceAll(`cid:${MAIL_LOGO_CID}`, logo);
  writeFileSync(join(OUT_DIR, file), page);
  console.log(`${email.subject}\n  -> ${join(OUT_DIR, file)}`);
}

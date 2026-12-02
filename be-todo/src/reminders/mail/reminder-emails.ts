import { html, type MailAttachmentInput, type SafeHtml } from '@nestjs/mail';
import {
  MAIL_APP_NAME,
  MAIL_BRAND,
  MAIL_FONT_STACK,
} from '../../constants/index.js';
import { MAIL_LOGO_ATTACHMENT, emailLayout } from '../../mail/email-layout.js';

export type ReminderEmail = {
  subject: string;
  html: SafeHtml;
  attachments: MailAttachmentInput[];
};

type ReminderEmailInput = {
  title: string;
  description: string | null;
  due: Date;
  timeZone: string;
};

/** "Tuesday, January 15, 2030 at 10:00 AM" in the user's timezone. */
export function formatDue(due: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(due);
}

export function reminderEmail(input: ReminderEmailInput): ReminderEmail {
  const c = MAIL_BRAND;
  const dueLabel = formatDue(input.due, input.timeZone);
  const body = html`
    <h1
      style="margin:0 0 12px;font-family:${MAIL_FONT_STACK};font-size:24px;line-height:1.3;color:${c.navy};"
    >
      Reminder: ${input.title}
    </h1>
    <p style="margin:0 0 20px;">Your todo is coming up.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td
          style="background:${c.tealSoft};border:1px solid ${c.tealBorder};border-radius:12px;padding:18px 20px;"
        >
          <p style="margin:0;font-size:13px;color:${c.muted};">Due</p>
          <p
            style="margin:4px 0 0;font-size:18px;font-weight:700;color:${c.navy};"
          >
            ${dueLabel}
          </p>
        </td>
      </tr>
    </table>
    ${
      input.description
        ? html`<p style="margin:20px 0 0;white-space:pre-wrap;">
            ${input.description}
          </p>`
        : html``
    }
    <hr style="border:0;border-top:1px solid ${c.line};margin:28px 0 20px;" />
    <p style="margin:0;font-size:14px;color:${c.muted};">
      You get this because you turned on "Remind me" for this todo in
      ${MAIL_APP_NAME}. Turn it off by editing the todo.
    </p>
  `;
  return {
    subject: `Reminder: ${input.title} is due ${dueLabel}`,
    html: emailLayout({
      preheader: `Due ${dueLabel}`,
      children: body,
    }),
    attachments: [MAIL_LOGO_ATTACHMENT],
  };
}

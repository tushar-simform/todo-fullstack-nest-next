import { ConfigService } from '@nestjs/config';
import { LogMailTransport, SmtpTransport } from '@nestjs/mail';
import { MAIL_TRANSPORT } from '../constants/index.js';
import type { Env } from './env.schema.js';

/** `log` (default) prints mails in the server log; MAIL_TRANSPORT=smtp + SMTP_URL sends them. */
export const mailConfig = {
  inject: [ConfigService],
  useFactory: (config: ConfigService<Env, true>) => ({
    transport:
      config.get('MAIL_TRANSPORT', { infer: true }) === MAIL_TRANSPORT.smtp
        ? new SmtpTransport({
            url: config.get('SMTP_URL', { infer: true }),
            pool: true,
          })
        : new LogMailTransport(),
    from: config.get('MAIL_FROM', { infer: true }),
  }),
};

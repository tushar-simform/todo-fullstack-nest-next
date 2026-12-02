import { Injectable, Logger } from '@nestjs/common';
import { Mailer } from '@nestjs/mail';
import {
  passwordResetEmail,
  verificationEmail,
  type AuthEmail,
} from './auth-emails.js';

/**
 * Delivery is fire-and-forget: waiting on the mail server would let response time
 * reveal whether an account exists. Failures are logged (the user can ask again).
 */
@Injectable()
export class AuthMailService {
  private readonly logger = new Logger(AuthMailService.name);

  constructor(private readonly mailer: Mailer) {}

  sendVerificationCode(to: string, code: string): void {
    this.deliver(to, verificationEmail(code));
  }

  sendPasswordResetCode(to: string, code: string): void {
    this.deliver(to, passwordResetEmail(code));
  }

  private deliver(to: string, email: AuthEmail): void {
    this.mailer.send({ to, ...email }).catch((error: unknown) => {
      this.logger.error(`Could not send "${email.subject}" email`, error);
    });
  }
}

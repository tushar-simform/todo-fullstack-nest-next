import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { MoreThanOrEqual, Repository } from 'typeorm';
import {
  AUTH_CODE_LENGTH,
  AUTH_CODE_MAX_FAILED_ATTEMPTS,
  AUTH_CODE_RESEND_COOLDOWN_SECONDS,
  AUTH_CODE_TTL_MINUTES,
  type AuthCodePurpose,
} from '../../constants/index.js';
import { AuthCode } from '../entities/auth-code.entity.js';

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;

@Injectable()
export class AuthCodesService {
  constructor(
    @InjectRepository(AuthCode) private readonly codes: Repository<AuthCode>,
  ) {}

  /** Replaces the user's code and returns it, or `null` if one was issued within the cooldown (still valid). */
  async issue(
    userId: string,
    purpose: AuthCodePurpose,
  ): Promise<string | null> {
    const now = Date.now();
    const existing = await this.codes.findOneBy({ userId, purpose });
    if (
      existing &&
      now - existing.createdAt.getTime() <
        AUTH_CODE_RESEND_COOLDOWN_SECONDS * MS_PER_SECOND
    ) {
      return null;
    }

    const code = randomInt(0, 10 ** AUTH_CODE_LENGTH)
      .toString()
      .padStart(AUTH_CODE_LENGTH, '0');
    await this.codes.upsert(
      {
        userId,
        purpose,
        codeHash: hashCode(userId, purpose, code),
        expiresAt: new Date(now + AUTH_CODE_TTL_MINUTES * MS_PER_MINUTE),
        failedAttempts: 0,
        createdAt: new Date(now),
      },
      ['userId', 'purpose'],
    );
    return code;
  }

  /** A correct code is single-use; wrong guesses are counted and the code is deleted after too many (anti brute-force). */
  async consume(
    userId: string,
    purpose: AuthCodePurpose,
    code: string,
  ): Promise<boolean> {
    const stored = await this.codes.findOneBy({ userId, purpose });
    if (!stored) return false;
    if (stored.expiresAt.getTime() <= Date.now()) {
      await this.codes.delete({ id: stored.id });
      return false;
    }

    if (!safeEqual(stored.codeHash, hashCode(userId, purpose, code))) {
      // Atomic increment: parallel guesses can't dodge the limit.
      await this.codes.increment({ id: stored.id }, 'failedAttempts', 1);
      await this.codes.delete({
        id: stored.id,
        failedAttempts: MoreThanOrEqual(AUTH_CODE_MAX_FAILED_ATTEMPTS),
      });
      return false;
    }

    // Only one of two simultaneous requests gets to delete the row.
    const { affected } = await this.codes.delete({ id: stored.id });
    return affected === 1;
  }
}

function hashCode(
  userId: string,
  purpose: AuthCodePurpose,
  code: string,
): string {
  return createHash('sha256')
    .update(`${userId}:${purpose}:${code}`)
    .digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

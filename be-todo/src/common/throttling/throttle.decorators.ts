import { SetMetadata, applyDecorators } from '@nestjs/common';
import { Throttle, minutes, seconds } from '@nestjs/throttler';
import {
  EMAIL_SEND_ROUTE_KEY,
  THROTTLER_COOLDOWN,
  THROTTLE_DEFAULT_LIMIT,
  THROTTLE_SEND_CODE_ATTEMPTS,
  THROTTLE_SEND_CODE_WINDOW_MINUTES,
  THROTTLE_SEND_COOLDOWN_SECONDS,
} from '../../constants/index.js';
import { accountEmail } from './account-email.js';

/**
 * Limits per email, not per IP: the web app calls this API from one server
 * address, so a per-IP limit would let one user lock out everyone. Blocked: 429
 * with the exact wait in `Retry-After`.
 */
export const ThrottlePerEmail = (limit: number, windowMinutes: number) =>
  Throttle({
    default: {
      limit,
      ttl: minutes(windowMinutes),
      getTracker: accountEmail,
    },
  });

/**
 * For email-sending routes: an hourly cap plus a cooldown. The cooldown is a
 * second throttler, off elsewhere (see `isEmailSendRoute`); it sends
 * `Retry-After-cooldown`, the cap `Retry-After`.
 */
export const ThrottleEmailSends = () =>
  applyDecorators(
    SetMetadata(EMAIL_SEND_ROUTE_KEY, true),
    Throttle({
      default: {
        limit: THROTTLE_SEND_CODE_ATTEMPTS,
        ttl: minutes(THROTTLE_SEND_CODE_WINDOW_MINUTES),
        getTracker: accountEmail,
      },
      [THROTTLER_COOLDOWN]: {
        limit: 1,
        ttl: seconds(THROTTLE_SEND_COOLDOWN_SECONDS),
        getTracker: accountEmail,
      },
    }),
  );

export const isEmailSendRoute = (context: {
  getHandler: () => object;
}): boolean =>
  Reflect.getMetadata(EMAIL_SEND_ROUTE_KEY, context.getHandler()) === true;

/** The app-wide throttlers: per-IP default, plus the email cooldown. */
export const APP_THROTTLERS = [
  { name: 'default', ttl: minutes(1), limit: THROTTLE_DEFAULT_LIMIT },
  {
    name: THROTTLER_COOLDOWN,
    ttl: seconds(THROTTLE_SEND_COOLDOWN_SECONDS),
    limit: 1,
    skipIf: (context: { getHandler: () => object }) =>
      !isEmailSendRoute(context),
  },
];

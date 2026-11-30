import type { AuthenticationModuleOptions } from '@nestjs/authentication';
import { ConfigService } from '@nestjs/config';
import { JWT_AUDIENCE, JWT_ISSUER } from '../constants/index.js';
import type { Env } from './env.schema.js';

/**
 * JWT access tokens only (no sessions, no refresh tokens). Used by
 * `AuthenticationModule.forRootAsync`, which makes every route require a valid
 * token unless it is marked @Public().
 */
export const authenticationConfig = {
  inject: [ConfigService],
  useFactory: (
    config: ConfigService<Env, true>,
  ): AuthenticationModuleOptions => ({
    accessToken: {
      key: config.get('JWT_SECRET', { infer: true }),
      ttl: config.get('JWT_TTL', { infer: true }),
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    },
    refreshToken: false,
  }),
};

import { ConfigService } from '@nestjs/config';
import type { TypeOrmModuleAsyncOptions } from '@nestjs/typeorm';
import type { Env } from './env.schema.js';

/** PostgreSQL connection for `TypeOrmModule.forRootAsync` (the TypeORM CLI uses `database/data-source.ts`). */
export const databaseConfig: TypeOrmModuleAsyncOptions = {
  inject: [ConfigService],
  useFactory: (config: ConfigService<Env, true>) => ({
    type: 'postgres',
    uuidExtension: 'pgcrypto',
    url: config.get('DATABASE_URL', { infer: true }),
    autoLoadEntities: true,
    migrations: [import.meta.dirname + '/../database/migrations/*.js'],
    migrationsRun: true,
    // Schema changes go through migrations, never synchronize.
    synchronize: false,
  }),
};

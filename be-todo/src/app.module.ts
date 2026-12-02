import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { MailModule } from '@nestjs/mail';
import { createObserveModule } from '@nestjs/observe';
import { AuthenticationModule } from '@nestjs/authentication';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { APP_THROTTLERS } from './common/throttling/throttle.decorators.js';
import { authenticationConfig } from './config/authentication.config.js';
import { databaseConfig } from './config/database.config.js';
import { envSchema } from './config/env.schema.js';
import { mailConfig } from './config/mail.config.js';
import { RemindersModule } from './reminders/reminders.module.js';
import { TodosModule } from './todos/todos.module.js';
import { UsersModule } from './users/users.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Must stay first: loads .env into process.env before ObserveModule.forRoot() reads it below.
    ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema }),
    TypeOrmModule.forRootAsync(databaseConfig),
    // Per-IP limit; auth routes add stricter per-email ones. In the root module so it runs before the auth guard.
    ThrottlerModule.forRoot(APP_THROTTLERS),
    AuthenticationModule.forRootAsync(authenticationConfig),
    MailModule.forRootAsync(mailConfig),
    ScheduleModule.forRoot(),

    UsersModule,
    AuthModule,
    TodosModule,
    RemindersModule,

    // Observe setup: sign up at https://observe.nestjs.com, then `npx @nestjs/observe link` writes the keys into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'be-todo',
    }),
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}

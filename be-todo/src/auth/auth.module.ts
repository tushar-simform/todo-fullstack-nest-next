import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { AccountsService } from './services/accounts.service.js';
import { AuthCode } from './entities/auth-code.entity.js';
import { AuthCodesService } from './services/auth-codes.service.js';
import { AuthMailService } from './mail/auth-mail.service.js';
import { AuthController } from './auth.controller.js';
import { CredentialsService } from './services/credentials.service.js';
import { JwtAuth } from './services/jwt-auth.provider.js';

@Module({
  imports: [UsersModule, TypeOrmModule.forFeature([AuthCode])],
  controllers: [AuthController],
  providers: [
    JwtAuth,
    CredentialsService,
    AccountsService,
    AuthCodesService,
    AuthMailService,
  ],
})
export class AuthModule {}

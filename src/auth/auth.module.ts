import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';

import { MailModule } from '../mail/mail.module';
import { UserModule } from '../user/user.module';

import { AuthConfig } from './auth.config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { jwtModuleImporter } from './jwt-importer';
import { JwtStrategy } from './jwt-strategy';

@Module({
  providers: [
    JwtStrategy,
    AuthConfig,
    AuthService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
  exports: [AuthService, AuthConfig],
  imports: [ConfigModule, UserModule, MailModule, jwtModuleImporter()],
  controllers: [AuthController],
})
export class AuthModule {}

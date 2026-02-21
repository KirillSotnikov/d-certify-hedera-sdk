import { DynamicModule, forwardRef } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { IAuthConfig, AuthConfig } from './auth.config';
import { AuthModule } from './auth.module';

export const jwtModuleImporter = (): DynamicModule =>
  JwtModule.registerAsync({
    imports: [ConfigModule, forwardRef(() => AuthModule)],
    useFactory: ({ jwtSecret }: IAuthConfig) => ({
      secret: jwtSecret ?? 'some_default_secret',
    }),
    inject: [AuthConfig],
  });

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';

const JWT_LIFETIME_IN_HOURS = 'JWT_LIFETIME_IN_HOURS';
const JWT_SECRET = 'JWT_SECRET';

const validator = z.object({
  jwtLifetime: z.number(),
  jwtSecret: z.string({
    required_error: `Environment variable ${JWT_SECRET} must be set`,
  }),
});

@Injectable()
export class AuthConfig implements IAuthConfig {
  readonly jwtLifetime: number;
  readonly jwtSecret: string;

  constructor(configService: ConfigService) {
    this.jwtLifetime =
      Number.parseInt(configService.get<string>(JWT_LIFETIME_IN_HOURS, '24')) *
      60 *
      60 *
      1000;
    this.jwtSecret = configService.get<string>(JWT_SECRET, 'some_secret');

    this.validate();
  }

  validate() {
    validator.parse(this);
  }
}

export type IAuthConfig = z.infer<typeof validator>;

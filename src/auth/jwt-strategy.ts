import { Inject, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { IAuthConfig, AuthConfig } from './auth.config';
import { IAccessTokenPayloadInterface } from './types/access-token-payload.interface';
import { IAuthorizedRequest } from './types/authorized-request.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(@Inject(AuthConfig) private readonly config: IAuthConfig) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.jwtSecret,
    });
  }

  async validate(
    payload: IAccessTokenPayloadInterface
  ): Promise<IAuthorizedRequest['user']> {
    return {
      id: payload.id,
      email: payload.email,
      role: payload.role,
    };
  }
}

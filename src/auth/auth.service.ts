import { randomInt } from 'node:crypto';

import { EntityManager, MikroORM } from '@mikro-orm/core';
import { ForbiddenException, Inject, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { MailService } from '../mail/mail.service';
import { User } from '../user/models/user.entity';
import { UserRole } from '../user/types/user-role.enum';
import { UserService } from '../user/user.service';

import { AuthConfig, IAuthConfig } from './auth.config';
import { VerificationCode } from './models/verification-code.entity';
import { IAccessTokenPayloadInterface } from './types/access-token-payload.interface';

const VERIFICATION_CODE_DIGITS = 6;

const SERVICE_CODE_LIST = (process.env.AUTH_SERVICE_CODE_LIST ?? '')
  .split('|')
  .filter(Boolean);

@Injectable()
export class AuthService {
  private readonly logger = new Logger(this.constructor.name);
  @Inject() private readonly orm: MikroORM;
  @Inject() private readonly em: EntityManager;
  @Inject() private readonly jwtService: JwtService;
  @Inject() private readonly userService: UserService;
  @Inject() private readonly mailService: MailService;
  @Inject(AuthConfig) private readonly config: IAuthConfig;

  private getIsServiceCode(code: string) {
    return SERVICE_CODE_LIST.some((serviceCode) => serviceCode === code);
  }

  async initiateSignIn(email: string, role: UserRole) {
    const code = VerificationCode.create({
      email,
      value: randomInt(
        10 ** (VERIFICATION_CODE_DIGITS - 1),
        10 ** VERIFICATION_CODE_DIGITS
      ).toString(10),
      role,
    });
    const existUser = await this.userService.findUserByEmailAndRole(
      email,
      role
    );
    await this.em.persistAndFlush(code);
    this.mailService.sendVerificationCode({
      codeId: String(code.id),
      code: code.value,
      email: email,
    });
    return {
      id: code.id,
      value: code.value,
      newUser: !existUser,
    };
  }

  private loginWithCredentials(user: User): string {
    const payload = {
      email: user.email,
      id: user.id,
      role: user.role,
    } as IAccessTokenPayloadInterface;
    return this.jwtService.sign(payload, {
      expiresIn: this.config.jwtLifetime,
    });
  }

  async verifyCodeSignIn(values: { code: string; id: number; name?: string }) {
    const code = await this.verifyCode(values);
    if (!code) {
      throw new ForbiddenException('Invalid verification code');
    }
    const user = await this.userService.findOrCreateUserByEmailAndRole({
      role: code.role,
      email: code.email,
      name: values.name,
    });

    const accessToken = this.loginWithCredentials(user);

    return { accessToken };
  }

  private async verifyCode({ code: value, id }: { code: string; id: number }) {
    const code = await this.em.findOne(VerificationCode, {
      id,
      deletedAt: null,
    });
    if (!code) return null;

    if (code.isValid(value) || this.getIsServiceCode(value)) {
      code.delete();
      await this.em.persistAndFlush(code);
      return code;
    }
    return null;
  }
}

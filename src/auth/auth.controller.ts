import { Body, Controller, Inject, Post } from '@nestjs/common';

import { UserRole } from '../user/types/user-role.enum';

import { AuthService } from './auth.service';
import { SignInDto } from './dtos/sign-in.dto';
import { VerifyCodeDto } from './dtos/verify-code.dto';
import { PublicRoute } from './public-route.decorator';

@Controller('auth')
export class AuthController {
  @Inject() private readonly authService: AuthService;

  @PublicRoute()
  @Post('issuer/sign-in')
  async issuerSignIn(@Body() body: SignInDto) {
    const code = await this.authService.initiateSignIn(
      body.email,
      UserRole.ISSUER
    );
    return code;
  }

  @PublicRoute()
  @Post('issuer/sign-in/verify')
  async issuerVerifySignIn(@Body() body: VerifyCodeDto) {
    const { accessToken } = await this.authService.verifyCodeSignIn(body);
    return { accessToken };
  }

  @PublicRoute()
  @Post('customer/sign-in')
  async customerSignIn(@Body() body: SignInDto) {
    const code = await this.authService.initiateSignIn(
      body.email,
      UserRole.CUSTOMER
    );
    return code;
  }

  @PublicRoute()
  @Post('customer/sign-in/verify')
  async customerVerifySignIn(@Body() body: VerifyCodeDto) {
    const { accessToken } = await this.authService.verifyCodeSignIn(body);
    return { accessToken };
  }
}

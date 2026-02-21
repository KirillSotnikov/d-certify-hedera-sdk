import { createParamDecorator, ExecutionContext } from '@nestjs/common';

import { IAuthorizedRequest } from './types/authorized-request.interface';

export type IAuthData = IAuthorizedRequest['user'];

export const AuthData = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as IAuthData;
  }
);

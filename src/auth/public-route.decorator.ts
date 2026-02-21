import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_ROUTE_KEY = Symbol('isPublic');

export const PublicRoute = (): ReturnType<typeof SetMetadata> =>
  SetMetadata(IS_PUBLIC_ROUTE_KEY, true);

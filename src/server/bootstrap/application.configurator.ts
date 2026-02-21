import {
  INestApplication,
  RequestMethod,
  ValidationPipe,
} from '@nestjs/common';
import { Logger } from 'nestjs-pino';

export const configureApplication = (app: INestApplication) => {
  app.useLogger(app.get(Logger));
  app
    .useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })
    )
    .setGlobalPrefix('api/v1', {
      exclude: [
        { path: 'api/tools/healthz/alive', method: RequestMethod.GET },
        { path: 'api/tools/healthz/ready', method: RequestMethod.GET },
      ],
    })
    .setGlobalPrefix('api/v1')
    .enableCors();
};

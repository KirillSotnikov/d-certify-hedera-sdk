import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';

import { AppModule } from './app.module';
import { configureApplication } from './server/bootstrap/application.configurator';
import { fastifyServerFactory } from './server/fastify.server';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    // @ts-expect-error typing error
    new FastifyAdapter(fastifyServerFactory())
  );
  configureApplication(app);

  const port = process.env.PORT || 8080;

  await app.listen(port, '0.0.0.0');
  console.log(`🚀 Application is running on: http://0.0.0.0:${port}`);

  process
    .on('unhandledRejection', (err, p) => {
      console.error({ err, p }, 'Unhandled Rejection at Promise');
    })
    .on('uncaughtException', (err) => {
      console.error({ err }, 'Uncaught Exception thrown');
    });
}

bootstrap();

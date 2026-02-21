import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';
import {
  ConfigModule as NestConfigModule,
  // ConfigService,
} from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { LoggerModule } from 'nestjs-pino';

import { AuthModule } from './auth/auth.module';
// import { BlockProcessorModule } from './block-processor/block-processor.module';
// import { cacheModuleImporter } from './cache/cache.importer';
// import { CacheModule } from './cache/cache.module';
import { IpfsModule } from './ipfs/ipfs.module';
import { IssuerModule } from './issuer/issuer.module';
// import { ProxyModule } from './proxy/proxy.module';
// import { RedisModule } from './redis';
// import { RedisConfig } from './redis/redis.config';
// import { RequesterModule } from './requester/requester.module';
// import { RpcModule } from './rpc/rpc.module';
import { MailModule } from './mail/mail.module';
import { loggerConfig } from './server/bootstrap/logger.config';
import { mikroOrmFactory } from './server/mikro-orm/mikro-orm-factory';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV === 'test' ? '.env.test' : '.env',
    }),
    MikroOrmModule.forRootAsync({ useFactory: mikroOrmFactory }),
    EventEmitterModule.forRoot({ ignoreErrors: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        autoLogging: false,
        ...loggerConfig(),
      },
    }),
    // ProxyModule,
    AuthModule,
    // cacheModuleImporter(),
    // RpcModule,
    // CacheModule,
    // RequesterModule,
    // RedisModule,
    // RedisModule.forRootAsync({
    //   useFactory: (config: ConfigService) => {
    //     const c = new RedisConfig(config, new Logger('ioredis:common'));
    //     return {
    //       config: {
    //         url: c.redis.uri,
    //         tls: c.redis.options.tls,
    //         keyPrefix: c.redis.options.keyPrefix,
    //       },
    //     };
    //   },
    //   inject: [ConfigService],
    // }),
    IssuerModule,
    UserModule,
    IpfsModule,
    MailModule,
    // BlockProcessorModule,
  ],
  providers: [],
  controllers: [],
  exports: [],
})
export class AppModule {}

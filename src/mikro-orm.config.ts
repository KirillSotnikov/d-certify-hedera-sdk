import { resolve } from 'node:path';

import { MikroOrmModuleSyncOptions } from '@mikro-orm/nestjs/typings';
import { TsMorphMetadataProvider } from '@mikro-orm/reflection';

const sslCa = process.env.POSTGRES_SSL_CA || '';

export const mikroOrmConfig: MikroOrmModuleSyncOptions = {
  type: 'postgresql',
  debug: process.env.MIKRO_ORM_DEBUG !== 'false',
  entities: [resolve(__dirname, './**/*.entity.js')],
  entitiesTs: [resolve(__dirname, './**/*.entity.ts')],
  metadataProvider: TsMorphMetadataProvider,
  migrations: {
    tableName: 'db_migrations',
    path: resolve(__dirname, './migrations'),
    transactional: true,
    disableForeignKeys: false,
    allOrNothing: true,
    dropTables: true,
    safe: false,
    emit: 'ts',
    fileName: (v) =>
      `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}T${v.slice(
        8,
        10
      )}-${v.slice(10, 12)}-${v.slice(12)}.migration`,
  },
  driverOptions: {
    connection: {
      ssl: sslCa
        ? {
            rejectUnauthorized: true,
            ca: Buffer.from(sslCa, 'base64').toString('utf-8'),
          }
        : undefined,
    },
  },
};

export default mikroOrmConfig;

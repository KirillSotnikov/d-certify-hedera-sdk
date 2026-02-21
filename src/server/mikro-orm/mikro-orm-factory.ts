import { ConfigurationLoader } from '@mikro-orm/core';
import { MikroOrmModuleOptions } from '@mikro-orm/nestjs';

import { MikroOrmLogger } from './mikro-orm-logger';

export const mikroOrmFactory = async (): Promise<MikroOrmModuleOptions> => {
  const config = await ConfigurationLoader.getConfiguration();
  config.set('loggerFactory', (c) => new MikroOrmLogger(c));
  return config.getAll() as unknown as MikroOrmModuleOptions;
};

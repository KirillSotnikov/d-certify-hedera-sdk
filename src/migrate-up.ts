import { MikroORM } from '@mikro-orm/core';

import mikroOrmConfig from './mikro-orm.config';

const migrateUp = async () => {
  await new Promise((r) => {
    setTimeout(r, 10000);
  });
  const orm = await MikroORM.init({
    ...mikroOrmConfig,
  });
  await orm.getMigrator().up();
  process.exit(1);
};

migrateUp();

import { AsyncLocalStorage } from 'node:async_hooks';

export const mikroOrmLoggerAsyncStorage = new AsyncLocalStorage<{
  skipLogs: boolean;
}>();

import {
  LogContext,
  Logger,
  LoggerNamespace,
  LoggerOptions,
} from '@mikro-orm/core';
import { Logger as NestLogger } from '@nestjs/common';

import { mikroOrmLoggerAsyncStorage } from './async-storage';

const enabledNamespaces: LoggerNamespace[] = [
  'query',
  'query-params',
  'schema',
  'discovery',
  'info',
];

export class MikroOrmLogger implements Logger {
  private readonly loggers = new Map<LoggerNamespace, NestLogger>();

  constructor(private readonly options: LoggerOptions) {
    this.checkDebugMode(options.debugMode);

    enabledNamespaces.forEach((namespace) =>
      this.loggers.set(namespace, new NestLogger(`mikroorm:${namespace}`))
    );
  }

  private checkDebugMode(v?: boolean | LoggerNamespace[]) {
    if (typeof v === 'boolean') return;
    if (Array.isArray(v) && v.every((i) => enabledNamespaces.includes(i))) {
      return;
    }

    throw new TypeError('Wrong debug mode value');
  }

  log(namespace: LoggerNamespace, message: string, context?: LogContext) {
    if (!this.isEnabled(namespace)) return;
    const logger = this.loggers.get(namespace);
    if (!logger) return;
    logger.log(context, message);
  }

  error(namespace: LoggerNamespace, message: string, context?: LogContext) {
    if (!this.isEnabled(namespace)) return;
    const logger = this.loggers.get(namespace);
    if (!logger) return;
    logger.error(context, message);
  }

  warn(namespace: LoggerNamespace, message: string, context?: LogContext) {
    if (!this.isEnabled(namespace)) return;
    const logger = this.loggers.get(namespace);
    if (!logger) return;
    logger.warn(context, message);
  }

  logQuery(context: LogContext) {
    if (!this.isEnabled('query')) return;
    const logger = this.loggers.get('query');
    if (!logger) return;
    logger.log(context);
  }

  setDebugMode(debugMode: boolean | LoggerNamespace[]) {
    this.checkDebugMode(debugMode);
    this.options.debugMode = debugMode;
  }

  isEnabled(namespace: LoggerNamespace) {
    if (mikroOrmLoggerAsyncStorage.getStore()?.skipLogs) return false;

    return (
      !!this.options.debugMode &&
      (!Array.isArray(this.options.debugMode) ||
        this.options.debugMode.includes(namespace))
    );
  }
}

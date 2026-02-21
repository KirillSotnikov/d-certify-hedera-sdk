import pino from 'pino';

export const loggerConfig = () => ({
  ...(process.env.LOGGER_LEVEL ? { level: process.env.LOGGER_LEVEL } : {}),
  timestamp: pino.stdTimeFunctions.isoTime,
  transport:
    process.env.LOGGER_PRETTY === 'true'
      ? { target: 'pino-pretty' }
      : undefined,
  serializers: {
    req: (request) => request.id,
  },
});

const { env } = process;

export const fastifyConfig = {
  logHttp: env.LOG_HTTP === 'true',
  logHttpBody: env.LOG_HTTP_BODY === 'true',
};

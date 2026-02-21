import { uuid } from '#random';

import multiPart from '@fastify/multipart';
import { fastify } from 'fastify';

import { loggerConfig } from './bootstrap/logger.config';
import { fastifyConfig } from './fatsify.config';

const requestIdHeader = 'x-trace-id';

// FastifyServerOptions - specifying this real type
// leads to high CPU usage, so type is dropped
const fastifyOptions = {
  genReqId: () => uuid(),
  requestIdHeader,
  logger: fastifyConfig.logHttp ? { ...loggerConfig() } : false,
};

export const fastifyServerFactory = () => {
  const fastifyInstance = fastify(fastifyOptions);
  fastifyInstance.register(multiPart, {
    limits: {
      files: 1,
      fileSize: 30 * 1024 * 1024, // 30MB
    },
  });

  fastifyInstance.addHook('onSend', async (req, reply) => {
    reply.header(requestIdHeader, req.id);
    if (reply.statusCode === 201) reply.statusCode = 200;
  });

  if (fastifyConfig.logHttpBody) {
    fastifyInstance
      .addHook('preHandler', (req, reply, done) => {
        req.log.info(
          {
            method: req.method,
            url: req.url,
            parameters: req.params,
            headers: req.headers,
            body: req.body,
          },
          'incoming request details'
        );

        done();
      })
      .addHook('preSerialization', (req, reply, payload, next) => {
        if (payload) {
          req.log.info(
            {
              body: payload,
              statusCode: reply.statusCode,
              headers: reply.getHeaders(),
            },
            'response details'
          );
        }
        next();
      })
      .addHook('onRoute', (opts) => {
        if (!opts.path.startsWith('/api/server')) {
          opts.logLevel = 'silent';
        }
      });
  }

  return fastifyInstance;
};

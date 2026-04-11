/**
 * If you would like to turn your application into a standalone executable, look at server.js file
 */

import * as path from 'node:path'
import fastifyAutoload from '@fastify/autoload'
// import fastifyStatic from '@fastify/static'
import { FastifyError, FastifyInstance, FastifyPluginOptions } from 'fastify'

export default async function serviceApp (
  fastify: FastifyInstance,
  opts: FastifyPluginOptions
) {
  const { skipOverride, ...pluginOptions } = opts
  void skipOverride // This option only serves testing purpose

  const appRoot = process.cwd()

  // This loads all external plugins defined in plugins/external
  // those should be registered first as your application plugins might depend on them
  await fastify.register(fastifyAutoload, {
    dir: path.join(appRoot, 'src/plugins/external'),
    options: {}
  })

  // This loads all your application plugins defined in plugins/app
  // those should be support plugins that are reused
  // through your application
  await fastify.register(fastifyAutoload, {
    dir: path.join(appRoot, 'src/plugins/app'),
    options: { ...pluginOptions }
  })

  // This loads all plugins defined in routes
  // define your routes in one of these
  await fastify.register(fastifyAutoload, {
    dir: path.join(appRoot, 'src/routes'),
    autoHooks: true,
    cascadeHooks: true,
    options: { ...pluginOptions }
  })

  // await fastify.register(fastifyStatic, {
  //   root: path.join(appRoot, 'public'),
  //   prefix: '/'
  // })

  fastify.setErrorHandler((err: FastifyError, request, reply) => {
    fastify.log.error(
      {
        err,
        request: {
          method: request.method,
          url: request.url,
          query: request.query,
          params: request.params
        }
      },
      'Unhandled error occurred'
    )

    reply.code(err.statusCode ?? 500)

    const message =
      err.statusCode && err.statusCode < 500
        ? err.message
        : 'Internal Server Error'

    return { message }
  })

  fastify.setNotFoundHandler(
    {
      preHandler: fastify.rateLimit({
        max: 3,
        timeWindow: 500
      })
    },
    (request, reply) => {
      request.log.warn(
        {
          request: {
            method: request.method,
            url: request.url,
            query: request.query,
            params: request.params
          }
        },
        'Resource not found'
      )

      reply.code(404)
      return { message: 'Not Found' }
    }
  )
}

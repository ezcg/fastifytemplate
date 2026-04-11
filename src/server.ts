import * as path from 'node:path'
import fastifyStatic from '@fastify/static'
import fastify from 'fastify'
import serviceApp from './app'

async function main () {
  const app = fastify({
    logger: true
  })

  await app.register(serviceApp)

  await app.register(fastifyStatic, {
    root: path.join(process.cwd(), 'public'),
    prefix: '/'
  })

  try {
    await app.listen({
      port: Number(process.env.NODEJS_CONTAINER_PORT ?? 3000),
      host: '0.0.0.0'
    })
  } catch (error) {
    app.log.error(error)
    process.exit(1)
  }
}

// eslint-disable-next-line no-void
void main()

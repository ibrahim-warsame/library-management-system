// Bundles the compiled Nest app (dist/serverless.js) into one ESM file for Vercel.
// Why: Vercel's Node wrapper cannot require() ESM packages (Nest 12 is ESM-only,
// while @nestjs/throttler and passport packages are CommonJS), so everything is
// inlined here. Prisma stays external because it ships a native query engine.
import { build } from 'esbuild';

await build({
  entryPoints: ['dist/serverless.js'],
  outfile: 'dist/bundle.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  logLevel: 'warning',
  banner: {
    js: [
      "import { createRequire as __createRequire } from 'node:module';",
      "import { fileURLToPath as __fileURLToPath } from 'node:url';",
      "import { dirname as __dirnameOf } from 'node:path';",
      'const require = __createRequire(import.meta.url);',
      'const __filename = __fileURLToPath(import.meta.url);',
      'const __dirname = __dirnameOf(__filename);',
    ].join('\n'),
  },
  external: [
    '@prisma/client',
    // Native addon (ships prebuilt binaries per platform), must load from node_modules.
    'bcrypt',
    'node-gyp-build',
    '.prisma/client',
    // Optional Nest transports and adapters this app does not use.
    '@nestjs/microservices',
    '@nestjs/microservices/*',
    '@nestjs/websockets',
    '@nestjs/websockets/*',
    '@nestjs/platform-socket.io',
    '@nestjs/platform-fastify',
    '@fastify/static',
    '@fastify/view',
    'class-transformer/storage',
    'cache-manager',
    'amqplib',
    'amqp-connection-manager',
    'kafkajs',
    'mqtt',
    'nats',
    'ioredis',
    '@grpc/grpc-js',
    '@grpc/proto-loader',
  ],
});

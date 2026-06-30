import http from 'http';
import { Server } from 'socket.io';
import { createApp } from './app';
import { env } from './config/env';
import { initSocket } from './sockets';
import { prisma } from './config/prisma';

async function bootstrap(): Promise<void> {
  const app = createApp();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: env.corsOrigin.includes('*') ? true : env.corsOrigin,
      credentials: true,
    },
  });
  initSocket(io);

  server.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`🚀 Pet Premium Care API running on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async () => {
    await prisma.$disconnect();
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server', err);
  process.exit(1);
});

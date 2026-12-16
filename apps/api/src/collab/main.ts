import { loadConfig } from '../config.ts';
import { startTelemetry } from '../telemetry.ts';

const config = loadConfig();
startTelemetry(config.APPLICATIONINSIGHTS_CONNECTION_STRING, 'moonbook-collab');

const { createPool } = await import('../db/pool.ts');
const { createVerifier } = await import('../auth/verify.ts');
const { createCollabServer, listenAccessChanges } = await import('./server.ts');

const pool = createPool(config);
const server = createCollabServer({ pool, verify: createVerifier(config), port: config.PORT });
const stopListening = await listenAccessChanges(pool, (bookId) => {
  for (const name of server.hocuspocus.documents.keys()) {
    if (name.startsWith(`book/${bookId}/`)) server.hocuspocus.closeConnections(name);
  }
});

const shutdown = async () => {
  await stopListening();
  await server.destroy();
  await pool.end();
  process.exit(0);
};
process.on('SIGTERM', () => void shutdown());
process.on('SIGINT', () => void shutdown());

await server.listen();

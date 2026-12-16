import { loadConfig } from '../config.ts';
import { startTelemetry } from '../telemetry.ts';

const config = loadConfig();
startTelemetry(config.APPLICATIONINSIGHTS_CONNECTION_STRING, 'moonbook-api');

const { buildApp } = await import('./app.ts');
const { createPool } = await import('../db/pool.ts');
const { createVerifier } = await import('../auth/verify.ts');
const { createAssetStore } = await import('../storage/blobs.ts');

const pool = createPool(config);
const app = await buildApp({
  pool,
  verify: createVerifier(config),
  assets: createAssetStore(config),
  corsOrigins: config.CORS_ORIGINS.split(',').map((o) => o.trim()),
  deleteIdentities: config.GRAPH_DELETE_USERS === 'true',
});

const shutdown = async () => {
  await app.close();
  await pool.end();
  process.exit(0);
};
process.on('SIGTERM', () => void shutdown());
process.on('SIGINT', () => void shutdown());

await app.listen({ host: '0.0.0.0', port: config.PORT });

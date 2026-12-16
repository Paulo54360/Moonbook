import { useAzureMonitor } from '@azure/monitor-opentelemetry';

/** Traces et métriques vers Application Insights, sans corps de requête ni texte d'auteur (AD-6, AD-13). */
export function startTelemetry(connectionString: string | undefined, role: string): void {
  if (!connectionString) return;
  process.env.OTEL_SERVICE_NAME ??= role;
  useAzureMonitor({
    azureMonitorExporterOptions: { connectionString },
    enableLiveMetrics: false,
    instrumentationOptions: { http: { enabled: true }, postgreSql: { enabled: true } },
  });
}

import { api } from "@/lib/api/http";

export type HealthStatusDto = {
  systemHealth: "HEALTHY" | "DEGRADED" | "DOWN";
  cpu: {
    totalIdle: number;
    totalTick: number;
    cpuUsages: number;
  };
  memory: {
    totalMem: number;
    freeMem: number;
    memoryUsages: number;
  };
  uptime: number;
};

export type ExportOpsMetricsDto = {
  timeframeHours: number;
  since: string;
  counters: {
    pdfProcessed: number;
    pdfFailed: number;
    emailSent: number;
    emailFailed: number;
    cleanupCompleted: number;
    cleanupFailed: number;
    emailByReason?: {
      freeTierExport?: {
        sent: number;
        failed: number;
      };
      bulkApply?: {
        sent: number;
        failed: number;
      };
    };
  };
};

export const getHealthCheckApi = () => api.get<HealthStatusDto>("/health");

export const getExportOpsMetricsApi = (hours = 24) =>
  api.get<ExportOpsMetricsDto>("/metrics/export-ops", { query: { hours } });

import { listResumeExportsApi } from "@/lib/api/resumes.api";
import { getExportOpsMetricsApi } from "@/lib/api/system.api";

export const resumeAnalyticsApi = {
  getExportMetrics: getExportOpsMetricsApi,
  listResumeExports: listResumeExportsApi,
};

import { listBasicResumesApi } from "@/lib/api/resumes.api";
import { getExportOpsMetricsApi } from "@/lib/api/system.api";
import { getCurrentUserApi, getCurrentUserPlanUsageApi } from "@/lib/api/users.api";

export const dashboardApi = {
  getCurrentUser: getCurrentUserApi,
  getPlanUsage: getCurrentUserPlanUsageApi,
  listRecentResumes: listBasicResumesApi,
  getExportMetrics: getExportOpsMetricsApi,
};

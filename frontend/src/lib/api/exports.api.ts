import { api } from "@/lib/api/http";
import type { PaginatedResponse, PaginationFilters } from "@/lib/api/types";

export type ExportStatusDto = {
  status: "PENDING" | "READY" | "FAILED";
  exportId?: string;
  downloadUrl?: string | null;
};

export type FailedExportDto = {
  id: string;
  snapshotId: string;
  userId: string;
  status: "FAILED";
  url?: string | null;
  sizeBytes?: number | null;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type FailedExportEmailJobDto = {
  id: string;
  action: string;
  message?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
};

export const getExportStatusApi = (exportId: string) =>
  api.get<ExportStatusDto>(`/resumes/exports/${exportId}/status`);

export const retryFailedExportApi = (exportId: string) =>
  api.post<{ exportId: string; status: "PENDING" }, Record<string, never>>(
    `/resumes/exports/${exportId}/retry`,
    {},
  );

export const listFailedExportsApi = (filters: PaginationFilters = {}) =>
  api.get<PaginatedResponse<FailedExportDto>>("/resumes/exports/failed", {
    query: filters,
  });

export const listFailedExportEmailJobsApi = (filters: PaginationFilters = {}) =>
  api.get<PaginatedResponse<FailedExportEmailJobDto>>("/resumes/exports/failed-emails", {
    query: filters,
  });

export const retryFailedExportEmailJobApi = (jobId: string) =>
  api.post<
    { failedJobId: string; exportId: string; to: string; reason: "free-tier-export" | "bulk-apply" },
    Record<string, never>
  >(`/resumes/exports/failed-emails/${jobId}/retry`, {});

import { api } from "@/lib/api/http";
import type { DateRangeFilters, PaginatedResponse, PaginationFilters } from "@/lib/api/types";

export type ResumeDto = {
  id: string;
  userId: string;
  name: string;
  isDefault: boolean;
  data: Record<string, unknown>;
  templateId: string;
  templateVersion?: string | null;
  themeConfig?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
};

export type ResumeSnapshotDto = {
  id: string;
  resumeId: string;
  userId: string;
  data: Record<string, unknown>;
  createdAt: string;
};

export type ResumeFilters = PaginationFilters & DateRangeFilters;

export type ResumeExportStatus = "PENDING" | "READY" | "FAILED";

export type ResumeExportDto = {
  id: string;
  snapshotId: string;
  userId: string;
  status: ResumeExportStatus;
  url?: string | null;
  sizeBytes?: number | null;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ExportStatusResponseDto = {
  status: ResumeExportStatus;
  exportId?: string;
  downloadUrl?: string | null;
};

export const listResumesApi = (filters: ResumeFilters = {}) =>
  api.get<PaginatedResponse<ResumeDto>>("/resumes", { query: filters });

export const listBasicResumesApi = (filters: Omit<ResumeFilters, "page" | "limit"> = {}) =>
  api.get<ResumeDto[]>("/resumes/basic", { query: filters });

export const getResumeByIdApi = (resumeId: string) => api.get<ResumeDto>(`/resumes/${resumeId}`);

export const createResumeApi = (input: {
  name: string;
  data: Record<string, unknown>;
  templateId?: string;
  templateVersion?: string | null;
  themeConfig?: Record<string, unknown> | null;
}) => api.post<ResumeDto, typeof input>("/resumes", input);

export const updateResumeApi = (
  resumeId: string,
  input: {
    name?: string;
    data?: Record<string, unknown>;
    templateId?: string;
    templateVersion?: string | null;
    themeConfig?: Record<string, unknown> | null;
  },
) => api.patch<ResumeDto, typeof input>(`/resumes/${resumeId}`, input);

export const deleteResumeApi = (resumeId: string) => api.delete<ResumeDto>(`/resumes/${resumeId}`);

export const setDefaultResumeApi = (resumeId: string) =>
  api.patch<ResumeDto, Record<string, never>>(`/resumes/${resumeId}/default`, {});

export const listResumeSnapshotsApi = (resumeId: string, filters: ResumeFilters = {}) =>
  api.get<PaginatedResponse<ResumeSnapshotDto>>(`/resumes/${resumeId}/snapshots`, {
    query: filters,
  });

export const listResumeExportsApi = (
  resumeId: string,
  filters: ResumeFilters & { status?: ResumeExportStatus } = {},
) =>
  api.get<PaginatedResponse<ResumeExportDto>>(`/resumes/${resumeId}/exports`, {
    query: filters,
  });

export const getResumeExportStatusApi = (resumeId: string, exportId: string) =>
  api.get<ExportStatusResponseDto>(`/resumes/${resumeId}/exports/${exportId}/status`);

export const enqueueResumeExportApi = (
  resumeId: string,
  input: { store: boolean; idempotencyKey?: string },
) =>
  api.post<{ exportId: string; delivery: "download" | "email" }, typeof input>(
    `/resumes/${resumeId}/export`,
    input,
  );

export const downloadResumeExportDirectApi = async (resumeId: string): Promise<Blob> => {
  const response = await fetch(`${(import.meta.env.VITE_API_BASE_URL ?? "/api").replace(/\/$/, "")}/resumes/${resumeId}/export/download`, {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error("Failed to download direct export PDF");
  }

  return response.blob();
};

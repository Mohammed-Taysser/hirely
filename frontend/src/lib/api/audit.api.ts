import { api } from "@/lib/api/http";
import type { PaginatedResponse, PaginationFilters } from "@/lib/api/types";

export type AuditEntityType = "user" | "resume" | "resumeExport" | "plan";

export type AuditLogDto = {
  id: string;
  action: string;
  actorUserId?: string | null;
  entityType: AuditEntityType;
  entityId: string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
};

export type GetAuditLogsFilters = PaginationFilters & {
  entityType: AuditEntityType;
  entityId: string;
};

export const getAuditLogsApi = (filters: GetAuditLogsFilters) =>
  api.get<PaginatedResponse<AuditLogDto>>("/audit-logs", { query: filters });

import { api } from "@/lib/api/http";
import type { DateRangeFilters, PaginatedResponse, PaginationFilters } from "@/lib/api/types";

export type PlanLimitDto = {
  id: string;
  maxResumes: number;
  maxExports: number;
  dailyUploadMb: number;
  dailyExports: number;
  dailyExportEmails: number;
  dailyBulkApplies: number;
  planId: string;
  createdAt: string;
  updatedAt: string;
};

export type PlanDto = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  limits: PlanLimitDto;
  createdAt: string;
  updatedAt: string;
};

export type PlanFilters = PaginationFilters &
  DateRangeFilters & {
    code?: string;
    name?: string;
  };

export type PlanInput = {
  code: string;
  name: string;
  description?: string;
  limits: {
    maxResumes: number;
    maxExports: number;
    dailyUploadMb: number;
    dailyExports: number;
    dailyExportEmails: number;
    dailyBulkApplies: number;
  };
};

export const listPlansApi = (filters: PlanFilters = {}) =>
  api.get<PaginatedResponse<PlanDto>>("/plans", { query: filters });

export const getPlanByIdApi = (planId: string) => api.get<PlanDto>(`/plans/${planId}`);

export const createPlanApi = (input: PlanInput) => api.post<PlanDto, PlanInput>("/plans", input);

export const updatePlanApi = (planId: string, input: Partial<PlanInput>) =>
  api.patch<PlanDto, Partial<PlanInput>>(`/plans/${planId}`, input);

export const deletePlanApi = (planId: string) => api.delete<PlanDto>(`/plans/${planId}`);

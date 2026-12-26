import { api } from "@/lib/api/http";
import type { DateRangeFilters, PaginatedResponse, PaginationFilters } from "@/lib/api/types";

export type PlanDto = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
};

export type UserDto = {
  id: string;
  name: string;
  email: string;
  planId: string;
  pendingPlanId?: string | null;
  pendingPlanAt?: string | null;
  plan?: PlanDto;
  isVerified?: boolean;
  isDeleted?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UserPlanUsageDto = {
  plan: {
    id: string;
    code: string;
    name: string;
  };
  limits: {
    maxResumes: number;
    maxExports: number;
    dailyUploadMb: number;
    dailyUploadBytes: number;
    dailyExports: number;
    dailyExportEmails: number;
    dailyBulkApplies: number;
  };
  usage: {
    resumesUsed: number;
    exportsUsed: number;
    dailyExportsUsed: number;
    dailyUploadUsedBytes: number;
    dailyExportEmailsUsed: number;
    dailyBulkAppliesUsed: number;
  };
  remaining: {
    resumes: number;
    exports: number;
    dailyExports: number;
    dailyUploadBytes: number;
    dailyExportEmails: number;
    dailyBulkApplies: number;
  };
};

export type UsersFilters = PaginationFilters &
  DateRangeFilters & {
    name?: string;
    email?: string;
  };

export const getCurrentUserApi = () => api.get<UserDto>("/users/me");

export const getCurrentUserPlanUsageApi = () =>
  api.get<UserPlanUsageDto>("/users/me/plan-usage");

export const listUsersApi = (filters: UsersFilters = {}) =>
  api.get<PaginatedResponse<UserDto>>("/users", { query: filters, auth: false });

export const listBasicUsersApi = (
  filters: Omit<UsersFilters, "page" | "limit"> = {},
) => api.get<UserDto[]>("/users/basic", { query: filters });

export const getUserByIdApi = (userId: string) => api.get<UserDto>(`/users/${userId}`, { auth: false });

export const createUserApi = (input: {
  name: string;
  email: string;
  password: string;
}) => api.post<UserDto, typeof input>("/users", input);

export const updateUserApi = (userId: string, input: { name?: string; email?: string }) =>
  api.patch<UserDto, typeof input>(`/users/${userId}`, input);

export const deleteUserApi = (userId: string) => api.delete<UserDto>(`/users/${userId}`);

export const changeUserPlanApi = (
  userId: string,
  input: { planCode: string; scheduleAt?: string },
) => api.patch<UserDto, typeof input>(`/users/${userId}/plan`, input);

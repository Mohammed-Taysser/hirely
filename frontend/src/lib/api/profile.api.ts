import { getCurrentUserApi, getCurrentUserPlanUsageApi, updateUserApi } from "@/lib/api/users.api";

export const profileApi = {
  getProfile: getCurrentUserApi,
  getPlanUsage: getCurrentUserPlanUsageApi,
  updateUser: updateUserApi,
};

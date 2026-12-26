import { listPlansApi } from "@/lib/api/plans.api";
import { changeUserPlanApi, getCurrentUserApi, getCurrentUserPlanUsageApi } from "@/lib/api/users.api";

export const subscriptionApi = {
  getCurrentUser: getCurrentUserApi,
  getPlanUsage: getCurrentUserPlanUsageApi,
  listPlans: listPlansApi,
  changeUserPlan: changeUserPlanApi,
};

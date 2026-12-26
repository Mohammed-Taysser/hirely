import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type SalaryEstimateDto = {
  low: number;
  median: number;
  high: number;
  confidence: number;
};

export type SalaryNegotiationTipDto = {
  id: string;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
};

export type SalaryNegotiationEstimateInput = {
  role: string;
  yearsExp: number;
  location: string;
  skills: string[];
  hasCerts: boolean;
  companySize: string;
  jobDescription?: string;
};

export type SalaryNegotiationEstimateDto = {
  estimate: SalaryEstimateDto;
  tips: SalaryNegotiationTipDto[];
};

export const salaryNegotiationApi = {
  estimate: (_input: SalaryNegotiationEstimateInput) =>
    throwFeatureNotSupported("salaryNegotiation.estimate"),
  listSavedNegotiationPlans: () =>
    throwFeatureNotSupported("salaryNegotiation.savedPlans.list"),
  saveNegotiationPlan: (_input: SalaryNegotiationEstimateInput) =>
    throwFeatureNotSupported("salaryNegotiation.savedPlans.save"),
  deleteNegotiationPlan: (_planId: string) =>
    throwFeatureNotSupported("salaryNegotiation.savedPlans.delete"),
};

import { listPlansApi } from "@/lib/api/plans.api";
import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type FeatureHighlightDto = {
  id: string;
  title: string;
  description: string;
  category?: string;
};

export type LandingStatDto = {
  label: string;
  value: string;
};

export const marketingApi = {
  listPublicPlans: listPlansApi,
  listFeatureHighlights: () => throwFeatureNotSupported("marketing.features.list"),
  getLandingStats: () => throwFeatureNotSupported("marketing.landing.stats"),
  submitContactRequest: (_input: { name: string; email: string; message: string }) =>
    throwFeatureNotSupported("marketing.contact.submit"),
};

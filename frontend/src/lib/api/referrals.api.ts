import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type ReferralDto = {
  id: string;
  email: string;
  status: string;
  createdAt?: string;
  convertedAt?: string | null;
};

export const referralsApi = {
  getReferralSummary: () => throwFeatureNotSupported("referrals.summary"),
  listReferrals: () => throwFeatureNotSupported("referrals.list"),
  sendReferralInvite: (_input: { email: string }) =>
    throwFeatureNotSupported("referrals.sendInvite"),
  getReferralLeaderboard: () => throwFeatureNotSupported("referrals.leaderboard"),
};

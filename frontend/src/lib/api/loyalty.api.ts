import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type LoyaltyPointsDto = {
  balance: number;
  pending?: number;
  expiringSoon?: number;
};

export type LoyaltyPointTransactionDto = {
  id: string;
  type: "earned" | "redeemed" | "expired" | "bonus";
  amount: number;
  description: string;
  createdAt: string;
  expiresAt?: string;
};

export type LoyaltyAdminUserBalanceDto = {
  userId: string;
  userName: string;
  userEmail: string;
  tier: "free" | "pro" | "premium";
  balance: number;
  lifetimePoints: number;
  lastActivityAt?: string;
};

export type LoyaltyAdminTransactionDto = LoyaltyPointTransactionDto & {
  userId: string;
  userName: string;
};

export const loyaltyApi = {
  getMyPoints: (): Promise<LoyaltyPointsDto> => throwFeatureNotSupported("loyalty.myPoints"),
  getMyPointTransactions: (): Promise<LoyaltyPointTransactionDto[]> =>
    throwFeatureNotSupported("loyalty.myTransactions"),
  redeemPoints: (_input: { points: number; rewardId?: string }) =>
    throwFeatureNotSupported("loyalty.redeem"),
  adminListBalances: (): Promise<LoyaltyAdminUserBalanceDto[]> =>
    throwFeatureNotSupported("loyalty.admin.listBalances"),
  adminListTransactions: (): Promise<LoyaltyAdminTransactionDto[]> =>
    throwFeatureNotSupported("loyalty.admin.listTransactions"),
  adminAdjustBalance: (_input: { userId: string; points: number; reason: string }) =>
    throwFeatureNotSupported("loyalty.admin.adjustBalance"),
};

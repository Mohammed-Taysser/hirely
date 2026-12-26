import { api } from "@/lib/api/http";
import type { PaginatedResponse, PaginationFilters } from "@/lib/api/types";

export type BillingWebhookProvider = "stripe" | "paddle" | "mock";
export type BillingWebhookType =
  | "subscription.renewed"
  | "subscription.canceled"
  | "subscription.past_due";

export type BillingWebhookEventInput = {
  eventId: string;
  provider: BillingWebhookProvider;
  type: BillingWebhookType;
  userId: string;
  subscriptionId?: string;
  planCode?: string;
  fallbackPlanCode?: string;
  effectiveAt?: string;
  metadata?: Record<string, unknown>;
};

export type BillingWebhookResultDto = {
  eventId: string;
  applied: "none" | "planChanged" | "planScheduled";
  replayed: boolean;
};

export type BillingWebhookEventDto = {
  id: string;
  provider: BillingWebhookProvider;
  eventId: string;
  eventType: BillingWebhookType;
  status: "FAILED";
  error?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ReplayBillingWebhookResultDto = {
  webhookEventId: string;
  eventId: string;
  applied: "none" | "planChanged" | "planScheduled";
  replayed: boolean;
};

export const processBillingWebhookEventApi = (
  payload: BillingWebhookEventInput,
  headers?: {
    "x-billing-webhook-signature"?: string;
    "stripe-signature"?: string;
    "paddle-signature"?: string;
  },
) =>
  api.post<BillingWebhookResultDto, BillingWebhookEventInput>(
    "/billing/webhooks/events",
    payload,
    { auth: false, headers: { ...(headers ?? {}) } },
  );

export const listFailedBillingWebhookEventsApi = (filters: PaginationFilters = {}) =>
  api.get<PaginatedResponse<BillingWebhookEventDto>>("/billing/webhooks/failed", {
    query: filters,
  });

export const replayFailedBillingWebhookEventApi = (webhookEventId: string) =>
  api.post<ReplayBillingWebhookResultDto, Record<string, never>>(
    `/billing/webhooks/failed/${webhookEventId}/replay`,
    {},
  );

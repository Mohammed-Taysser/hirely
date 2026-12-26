import { useMemo, useState } from "react";
import type { ElementType } from "react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ApiError } from "@/lib/api/http";
import { subscriptionApi } from "@/lib/api/subscription.api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, Check, Crown, Loader2, Sparkles, Zap } from "lucide-react";

const planIconByCode: Record<string, ElementType> = {
  FREE: Zap,
  PRO: Sparkles,
  PLUS: Crown,
  PREMIUM: Crown,
};

const planColorByCode: Record<string, string> = {
  FREE: "bg-gray-500",
  PRO: "bg-primary",
  PLUS: "bg-amber-500",
  PREMIUM: "bg-amber-500",
};

export default function Subscription() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedPlanCode, setSelectedPlanCode] = useState<string>("");
  const [scheduleMode, setScheduleMode] = useState<"now" | "next-day">("now");

  const userQuery = useQuery({
    queryKey: ["subscription-user"],
    queryFn: subscriptionApi.getCurrentUser,
  });

  const usageQuery = useQuery({
    queryKey: ["subscription-usage"],
    queryFn: subscriptionApi.getPlanUsage,
  });

  const plansQuery = useQuery({
    queryKey: ["subscription-plans"],
    queryFn: () => subscriptionApi.listPlans({ page: 1, limit: 100 }),
  });

  const changePlanMutation = useMutation({
    mutationFn: () =>
      subscriptionApi.changeUserPlan(userQuery.data?.id ?? "", {
        planCode: selectedPlanCode,
        scheduleAt:
          scheduleMode === "next-day"
            ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
            : undefined,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["subscription-user"] });
      void queryClient.invalidateQueries({ queryKey: ["subscription-usage"] });
      toast({
        title: "Plan update requested",
        description:
          scheduleMode === "next-day"
            ? "Your plan change is scheduled for tomorrow."
            : "Your plan has been updated.",
      });
    },
    onError: (error) => {
      const message = error instanceof ApiError ? error.message : "Failed to update plan";
      toast({
        title: "Plan update failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const isLoading = userQuery.isLoading || usageQuery.isLoading || plansQuery.isLoading;
  const error = userQuery.error || usageQuery.error || plansQuery.error;

  const plans = useMemo(() => plansQuery.data?.data ?? [], [plansQuery.data?.data]);
  const currentPlanCode = usageQuery.data?.plan.code ?? "";
  const currentPlan = plans.find((plan) => plan.code === currentPlanCode);

  const sortedPlans = useMemo(() => {
    const order = { FREE: 0, PRO: 1, PLUS: 2, PREMIUM: 2 } as Record<string, number>;
    return [...plans].sort((a, b) => (order[a.code] ?? 99) - (order[b.code] ?? 99));
  }, [plans]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="min-h-[40vh] flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    const message = error instanceof ApiError ? error.message : "Failed to load subscription";
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="py-10 text-center space-y-3">
            <p className="text-sm text-destructive">{message}</p>
            <Button
              variant="outline"
              onClick={() => {
                void userQuery.refetch();
                void usageQuery.refetch();
                void plansQuery.refetch();
              }}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Subscription</h1>
          <p className="text-muted-foreground mt-1">Manage your plan and feature limits.</p>
        </div>

        <Card className="gradient-primary text-primary-foreground">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-white/20 flex items-center justify-center">
                  {currentPlan && (() => {
                    const Icon = planIconByCode[currentPlan.code] ?? Sparkles;
                    return <Icon className="h-7 w-7" />;
                  })()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-bold">{currentPlan?.name ?? usageQuery.data?.plan.name}</h2>
                    <Badge variant="secondary" className="bg-white/20 text-white">
                      Current
                    </Badge>
                  </div>
                  <p className="text-primary-foreground/80 mt-1">
                    Plan code: {(currentPlanCode || "FREE").toUpperCase()}
                  </p>
                </div>
              </div>
              <div className="text-sm text-primary-foreground/80">
                <p>Resumes used: {usageQuery.data?.usage.resumesUsed ?? 0}</p>
                <p>Daily exports used: {usageQuery.data?.usage.dailyExportsUsed ?? 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change Plan</CardTitle>
            <CardDescription>Request immediate or scheduled plan change.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Target plan</p>
                <Select value={selectedPlanCode} onValueChange={setSelectedPlanCode}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a plan" />
                  </SelectTrigger>
                  <SelectContent>
                    {sortedPlans.map((plan) => (
                      <SelectItem key={plan.id} value={plan.code}>
                        {plan.name} ({plan.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Apply when</p>
                <Select
                  value={scheduleMode}
                  onValueChange={(value) => setScheduleMode(value as "now" | "next-day")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="now">Apply now</SelectItem>
                    <SelectItem value="next-day">Schedule for tomorrow</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              onClick={() => changePlanMutation.mutate()}
              disabled={!selectedPlanCode || selectedPlanCode === currentPlanCode || changePlanMutation.isPending}
            >
              {changePlanMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <ArrowUpRight className="mr-2 h-4 w-4" />
              )}
              Update Plan
            </Button>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-3">
          {sortedPlans.map((plan) => {
            const Icon = planIconByCode[plan.code] ?? Sparkles;
            const isCurrent = plan.code === currentPlanCode;

            return (
              <Card key={plan.id} className={isCurrent ? "ring-2 ring-primary" : ""}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-10 w-10 rounded-lg ${planColorByCode[plan.code] ?? "bg-primary"} flex items-center justify-center`}
                    >
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle>{plan.name}</CardTitle>
                      <CardDescription>{plan.code}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-6 text-sm">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      Max resumes: {plan.limits.maxResumes}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      Daily exports: {plan.limits.dailyExports}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      Daily export emails: {plan.limits.dailyExportEmails}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      Daily bulk applies: {plan.limits.dailyBulkApplies}
                    </li>
                  </ul>
                  <Button
                    className="w-full"
                    variant={isCurrent ? "outline" : "default"}
                    disabled={isCurrent}
                    onClick={() => setSelectedPlanCode(plan.code)}
                  >
                    {isCurrent ? "Current Plan" : "Select"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {userQuery.data?.pendingPlanId && (
          <Card>
            <CardHeader>
              <CardTitle>Scheduled Change</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                You have a pending plan change scheduled at{" "}
                {userQuery.data.pendingPlanAt
                  ? new Date(userQuery.data.pendingPlanAt).toLocaleString()
                  : "a later time"}.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

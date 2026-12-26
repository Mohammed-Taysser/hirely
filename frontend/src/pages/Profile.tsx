import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { ApiError } from "@/lib/api/http";
import { profileApi } from "@/lib/api/profile.api";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, ArrowUpRight, Crown, FileText, HardDrive, Loader2, Mail, User } from "lucide-react";

const toTierVariant = (planCode?: string): "free" | "pro" | "premium" => {
  const code = planCode?.toUpperCase();
  if (code === "PRO") {
    return "pro";
  }
  if (code === "PLUS" || code === "PREMIUM") {
    return "premium";
  }
  return "free";
};

const bytesToMb = (value: number): number => Math.max(0, Math.round(value / (1024 * 1024)));

export default function Profile() {
  const { user: authUser } = useAuth();

  const profileQuery = useQuery({
    queryKey: ["profile-user"],
    queryFn: profileApi.getProfile,
  });

  const usageQuery = useQuery({
    queryKey: ["profile-usage"],
    queryFn: profileApi.getPlanUsage,
  });

  const isLoading = profileQuery.isLoading || usageQuery.isLoading;
  const error = profileQuery.error || usageQuery.error;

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
    const message = error instanceof ApiError ? error.message : "Failed to load profile";
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="py-10 text-center space-y-3">
            <p className="text-sm text-destructive">{message}</p>
            <Button
              variant="outline"
              onClick={() => {
                void profileQuery.refetch();
                void usageQuery.refetch();
              }}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  const profile = profileQuery.data;
  const usage = usageQuery.data;
  const tierVariant = toTierVariant(usage?.plan.code);
  const uploadUsedMb = bytesToMb(usage?.usage.dailyUploadUsedBytes ?? 0);
  const uploadLimitMb = bytesToMb(usage?.limits.dailyUploadBytes ?? 0);
  const uploadPercent =
    usage && usage.limits.dailyUploadBytes > 0
      ? (usage.usage.dailyUploadUsedBytes / usage.limits.dailyUploadBytes) * 100
      : 0;
  const resumePercent =
    usage && usage.limits.maxResumes > 0
      ? (usage.usage.resumesUsed / usage.limits.maxResumes) * 100
      : 0;

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-4xl">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Profile</h1>
          <p className="text-muted-foreground mt-1">Your account, plan, and usage overview.</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl gradient-accent flex items-center justify-center">
                  <User className="h-8 w-8 text-accent-foreground" />
                </div>
                <div>
                  <CardTitle>{profile?.name ?? authUser?.name ?? "User"}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <Mail className="h-4 w-4" />
                    {profile?.email ?? authUser?.email ?? "-"}
                  </CardDescription>
                </div>
              </div>
              <Badge variant={tierVariant} className="text-sm px-3 py-1">
                <Crown className="h-3 w-3 mr-1" />
                {(usage?.plan.code ?? "FREE").toUpperCase()}
              </Badge>
            </div>
          </CardHeader>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HardDrive className="h-5 w-5 text-muted-foreground" />
                  <CardTitle className="text-lg">Daily Upload</CardTitle>
                </div>
                <span className="text-sm text-muted-foreground">
                  {uploadUsedMb}MB / {uploadLimitMb}MB
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <Progress value={uploadPercent} className="h-2" />
              <p className="text-sm text-muted-foreground mt-3">
                {Math.max(0, uploadLimitMb - uploadUsedMb)}MB remaining today
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <CardTitle className="text-lg">Resumes</CardTitle>
                </div>
                <span className="text-sm text-muted-foreground">
                  {usage?.usage.resumesUsed ?? 0} / {usage?.limits.maxResumes ?? 0}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <Progress value={resumePercent} className="h-2" />
              <p className="text-sm text-muted-foreground mt-3">
                {usage?.remaining.resumes ?? 0} resumes remaining
              </p>
            </CardContent>
          </Card>
        </div>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Current Plan</CardTitle>
            <CardDescription>Live plan limits and usage</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="p-4 rounded-xl bg-secondary/50">
                <p className="text-sm text-muted-foreground mb-1">Daily Exports</p>
                <p className="text-2xl font-bold">
                  {usage?.usage.dailyExportsUsed ?? 0} / {usage?.limits.dailyExports ?? 0}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/50">
                <p className="text-sm text-muted-foreground mb-1">Export Emails</p>
                <p className="text-2xl font-bold">
                  {usage?.usage.dailyExportEmailsUsed ?? 0} / {usage?.limits.dailyExportEmails ?? 0}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/50">
                <p className="text-sm text-muted-foreground mb-1">Bulk Applies</p>
                <p className="text-2xl font-bold">
                  {usage?.usage.dailyBulkAppliesUsed ?? 0} / {usage?.limits.dailyBulkApplies ?? 0}
                </p>
              </div>
            </div>

            {tierVariant !== "premium" && (
              <div className="mt-6 p-6 rounded-xl gradient-primary text-primary-foreground">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-lg">Upgrade your plan</h3>
                    <p className="text-primary-foreground/80 text-sm mt-1">
                      Increase limits and unlock advanced export capabilities.
                    </p>
                  </div>
                  <Button asChild className="bg-accent-foreground text-primary hover:bg-accent-foreground/90 shrink-0">
                    <a href="/subscription">
                      Manage Plan
                      <ArrowUpRight className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-destructive/20">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Danger Zone
            </CardTitle>
            <CardDescription>Irreversible actions</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="font-medium">Delete Account</p>
              <p className="text-sm text-muted-foreground">Permanently delete your account and data.</p>
            </div>
            <Button variant="destructive" disabled>
              Coming Soon
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

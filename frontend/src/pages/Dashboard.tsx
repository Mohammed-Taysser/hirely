import { useMemo } from "react";
import { Link } from "react-router-dom";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AnalyticsCharts } from "@/components/dashboard/AnalyticsCharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { ApiError } from "@/lib/api/http";
import { dashboardApi } from "@/lib/api/dashboard.api";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Mail,
  Plus,
  TrendingUp,
} from "lucide-react";

const toUiTime = (value: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return formatDistanceToNow(date);
};

export default function Dashboard() {
  const { user } = useAuth();
  const displayName = user?.name?.split(" ")[0] || "User";

  const profileQuery = useQuery({
    queryKey: ["dashboard-profile"],
    queryFn: dashboardApi.getCurrentUser,
  });

  const usageQuery = useQuery({
    queryKey: ["dashboard-usage"],
    queryFn: dashboardApi.getPlanUsage,
  });

  const resumesQuery = useQuery({
    queryKey: ["dashboard-recent-resumes"],
    queryFn: () => dashboardApi.listRecentResumes(),
  });

  const exportMetricsQuery = useQuery({
    queryKey: ["dashboard-export-metrics"],
    queryFn: () => dashboardApi.getExportMetrics(24),
  });

  const isLoading =
    profileQuery.isLoading ||
    usageQuery.isLoading ||
    resumesQuery.isLoading ||
    exportMetricsQuery.isLoading;

  const errorMessage = useMemo(() => {
    const errors = [profileQuery.error, usageQuery.error, resumesQuery.error, exportMetricsQuery.error];
    const apiError = errors.find((error) => error instanceof ApiError) as ApiError | undefined;
    if (apiError) {
      return apiError.message;
    }
    const anyError = errors.find(Boolean);
    if (anyError instanceof Error) {
      return anyError.message;
    }
    return null;
  }, [exportMetricsQuery.error, profileQuery.error, resumesQuery.error, usageQuery.error]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="min-h-[40vh] flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  if (errorMessage) {
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="py-10 text-center space-y-3">
            <p className="text-sm text-destructive">{errorMessage}</p>
            <Button
              variant="outline"
              onClick={() => {
                void profileQuery.refetch();
                void usageQuery.refetch();
                void resumesQuery.refetch();
                void exportMetricsQuery.refetch();
              }}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  const recentResumes = (resumesQuery.data ?? [])
    .slice()
    .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
    .slice(0, 4);

  const usage = usageQuery.data;
  const metrics = exportMetricsQuery.data;
  const planName = profileQuery.data?.plan?.name ?? usage?.plan?.name ?? "Plan";

  const stats = [
    {
      title: "Total Resumes",
      value: usage?.usage.resumesUsed ?? recentResumes.length,
      icon: FileText,
      color: "text-tier-pro",
      bgColor: "bg-tier-pro/10",
    },
    {
      title: "Daily Exports Used",
      value: usage?.usage.dailyExportsUsed ?? 0,
      icon: Mail,
      color: "text-status-success",
      bgColor: "bg-status-success/10",
    },
    {
      title: "PDF Processed (24h)",
      value: metrics?.counters.pdfProcessed ?? 0,
      icon: CheckCircle2,
      color: "text-status-success",
      bgColor: "bg-status-success/10",
    },
    {
      title: "PDF Failed (24h)",
      value: metrics?.counters.pdfFailed ?? 0,
      icon: AlertCircle,
      color: "text-status-error",
      bgColor: "bg-status-error/10",
    },
  ];

  const activities = [
    {
      id: "plan",
      description: `Current plan: ${planName}`,
      ageLabel: "now",
    },
    {
      id: "exports",
      description: `Export emails sent (24h): ${metrics?.counters.emailSent ?? 0}`,
      ageLabel: "now",
    },
    ...recentResumes.slice(0, 3).map((resume) => ({
      id: resume.id,
      description: `Resume updated: ${resume.name}`,
      ageLabel: `${toUiTime(resume.updatedAt)} ago`,
    })),
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Welcome back, {displayName}</h1>
            <p className="text-muted-foreground mt-1">Here is your real-time resume activity.</p>
          </div>
          <Button variant="hero" asChild>
            <Link to="/resumes/new">
              <Plus className="mr-2 h-4 w-4" />
              New Resume
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-3xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className={`h-12 w-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Analytics Overview</h2>
          </div>
          <AnalyticsCharts />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Resumes</CardTitle>
                <CardDescription>Your latest server-synced resumes</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/resumes">
                  View All <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentResumes.length === 0 && (
                  <p className="text-sm text-muted-foreground">No resumes yet. Create your first one.</p>
                )}
                {recentResumes.map((resume) => (
                  <div
                    key={resume.id}
                    className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-secondary/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">{resume.name}</p>
                        <p className="text-sm text-muted-foreground">Updated {toUiTime(resume.updatedAt)} ago</p>
                      </div>
                    </div>
                    <Badge variant={resume.isDefault ? "secondary" : "outline"}>
                      {resume.isDefault ? "Default" : "Resume"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Based on live account data</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-0.5">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm">{activity.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">{activity.ageLabel}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Export Pipeline (24h)</CardTitle>
              <CardDescription>Worker results for PDF and email operations</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/resume-analytics">
                View Analytics <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="h-4 w-4 text-status-success" />
                  <Badge variant="success">PDF Processed</Badge>
                </div>
                <p className="font-medium text-2xl">{metrics?.counters.pdfProcessed ?? 0}</p>
              </div>
              <div className="p-4 rounded-xl border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="h-4 w-4 text-status-error" />
                  <Badge variant="error">PDF Failed</Badge>
                </div>
                <p className="font-medium text-2xl">{metrics?.counters.pdfFailed ?? 0}</p>
              </div>
              <div className="p-4 rounded-xl border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <Mail className="h-4 w-4 text-status-success" />
                  <Badge variant="success">Email Sent</Badge>
                </div>
                <p className="font-medium text-2xl">{metrics?.counters.emailSent ?? 0}</p>
              </div>
              <div className="p-4 rounded-xl border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-4 w-4 text-status-warning" />
                  <Badge variant="warning">Email Failed</Badge>
                </div>
                <p className="font-medium text-2xl">{metrics?.counters.emailFailed ?? 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

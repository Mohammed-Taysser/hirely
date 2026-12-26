import { useMemo, useState } from "react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ApiError } from "@/lib/api/http";
import { resumeAnalyticsApi } from "@/lib/api/resume-analytics.api";
import { listBasicResumesApi } from "@/lib/api/resumes.api";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckCircle, Clock, Download, Eye, FileText, Loader2, TrendingUp, XCircle } from "lucide-react";

const HOURS_BY_RANGE: Record<string, number> = {
  "24h": 24,
  "7d": 24 * 7,
  "30d": 24 * 30,
};

export default function ResumeAnalytics() {
  const [timeRange, setTimeRange] = useState<"24h" | "7d" | "30d">("7d");
  const [selectedResumeId, setSelectedResumeId] = useState<string>("");

  const resumesQuery = useQuery({
    queryKey: ["resume-analytics-resumes"],
    queryFn: () => listBasicResumesApi(),
  });

  const metricsQuery = useQuery({
    queryKey: ["resume-analytics-metrics", timeRange],
    queryFn: () => resumeAnalyticsApi.getExportMetrics(HOURS_BY_RANGE[timeRange]),
  });

  const exportsQuery = useQuery({
    queryKey: ["resume-analytics-exports", selectedResumeId, timeRange],
    queryFn: () =>
      resumeAnalyticsApi.listResumeExports(selectedResumeId, {
        page: 1,
        limit: 100,
      }),
    enabled: Boolean(selectedResumeId),
  });

  const isLoading =
    resumesQuery.isLoading || metricsQuery.isLoading || (selectedResumeId ? exportsQuery.isLoading : false);
  const error = resumesQuery.error || metricsQuery.error || exportsQuery.error;

  const resumes = useMemo(() => resumesQuery.data ?? [], [resumesQuery.data]);
  const selectedResumeName = resumes.find((resume) => resume.id === selectedResumeId)?.name;
  const exportsData = useMemo(() => exportsQuery.data?.data ?? [], [exportsQuery.data?.data]);
  const metrics = metricsQuery.data;

  const statusBreakdown = useMemo(() => {
    const pending = exportsData.filter((item) => item.status === "PENDING").length;
    const ready = exportsData.filter((item) => item.status === "READY").length;
    const failed = exportsData.filter((item) => item.status === "FAILED").length;

    return [
      { name: "READY", value: ready, color: "hsl(var(--status-success))" },
      { name: "PENDING", value: pending, color: "hsl(var(--status-warning))" },
      { name: "FAILED", value: failed, color: "hsl(var(--status-error))" },
    ];
  }, [exportsData]);

  const exportsOverTime = useMemo(() => {
    const bucket = new Map<string, { date: string; ready: number; failed: number; pending: number }>();

    exportsData.forEach((item) => {
      const date = new Date(item.createdAt);
      const key = Number.isNaN(date.getTime()) ? item.createdAt.slice(0, 10) : date.toISOString().slice(0, 10);

      if (!bucket.has(key)) {
        bucket.set(key, { date: key, ready: 0, failed: 0, pending: 0 });
      }

      const row = bucket.get(key)!;
      if (item.status === "READY") row.ready += 1;
      if (item.status === "FAILED") row.failed += 1;
      if (item.status === "PENDING") row.pending += 1;
    });

    return Array.from(bucket.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [exportsData]);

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
    const message = error instanceof ApiError ? error.message : "Failed to load resume analytics";
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-sm text-destructive">{message}</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  const topStats = [
    {
      label: "PDF Processed",
      value: metrics?.counters.pdfProcessed ?? 0,
      icon: Download,
      variant: "success" as const,
    },
    {
      label: "PDF Failed",
      value: metrics?.counters.pdfFailed ?? 0,
      icon: XCircle,
      variant: "error" as const,
    },
    {
      label: "Email Sent",
      value: metrics?.counters.emailSent ?? 0,
      icon: CheckCircle,
      variant: "success" as const,
    },
    {
      label: "Email Failed",
      value: metrics?.counters.emailFailed ?? 0,
      icon: Clock,
      variant: "warning" as const,
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Resume Analytics</h1>
            <p className="text-muted-foreground mt-1">Track real export metrics and resume outcomes.</p>
          </div>
          <div className="flex gap-2">
            <Select value={timeRange} onValueChange={(value) => setTimeRange(value as "24h" | "7d" | "30d")}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24h">Last 24h</SelectItem>
                <SelectItem value="7d">Last 7d</SelectItem>
                <SelectItem value="30d">Last 30d</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedResumeId} onValueChange={setSelectedResumeId}>
              <SelectTrigger className="w-[240px]">
                <SelectValue placeholder="Select resume" />
              </SelectTrigger>
              <SelectContent>
                {resumes.map((resume) => (
                  <SelectItem key={resume.id} value={resume.id}>
                    {resume.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {topStats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <stat.icon className="h-5 w-5 text-muted-foreground" />
                  <Badge variant={stat.variant}>{stat.label}</Badge>
                </div>
                <p className="text-3xl font-bold mt-3">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Export Status Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedResumeId ? (
                <p className="text-sm text-muted-foreground">Select a resume to see detailed export timeline.</p>
              ) : exportsOverTime.length === 0 ? (
                <p className="text-sm text-muted-foreground">No exports yet for {selectedResumeName}.</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={exportsOverTime}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="date" className="text-xs fill-muted-foreground" />
                    <YAxis className="text-xs fill-muted-foreground" />
                    <Tooltip />
                    <Area type="monotone" dataKey="ready" stroke="hsl(var(--status-success))" fill="hsl(var(--status-success) / 0.2)" />
                    <Area type="monotone" dataKey="pending" stroke="hsl(var(--status-warning))" fill="hsl(var(--status-warning) / 0.2)" />
                    <Area type="monotone" dataKey="failed" stroke="hsl(var(--status-error))" fill="hsl(var(--status-error) / 0.2)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedResumeId ? (
                <p className="text-sm text-muted-foreground">Choose a resume first.</p>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={statusBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                        {statusBreakdown.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 mt-2">
                    {statusBreakdown.map((item) => (
                      <div key={item.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-muted-foreground">{item.name}</span>
                        </div>
                        <span className="font-medium">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Worker Summary ({timeRange})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={[
                  {
                    name: "Jobs",
                    pdfProcessed: metrics?.counters.pdfProcessed ?? 0,
                    pdfFailed: metrics?.counters.pdfFailed ?? 0,
                    emailSent: metrics?.counters.emailSent ?? 0,
                    emailFailed: metrics?.counters.emailFailed ?? 0,
                  },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" className="text-xs fill-muted-foreground" />
                <YAxis className="text-xs fill-muted-foreground" />
                <Tooltip />
                <Bar dataKey="pdfProcessed" fill="hsl(var(--status-success))" />
                <Bar dataKey="pdfFailed" fill="hsl(var(--status-error))" />
                <Bar dataKey="emailSent" fill="hsl(var(--primary))" />
                <Bar dataKey="emailFailed" fill="hsl(var(--status-warning))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {selectedResumeId && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Recent Exports for {selectedResumeName}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {exportsData.slice(0, 8).map((exportItem) => (
                  <div
                    key={exportItem.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <div>
                      <p className="text-sm font-medium">{new Date(exportItem.createdAt).toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">{exportItem.id}</p>
                    </div>
                    <Badge
                      variant={
                        exportItem.status === "READY"
                          ? "success"
                          : exportItem.status === "FAILED"
                            ? "error"
                            : "warning"
                      }
                    >
                      {exportItem.status}
                    </Badge>
                  </div>
                ))}
                {exportsData.length === 0 && (
                  <p className="text-sm text-muted-foreground">No exports found for this resume.</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

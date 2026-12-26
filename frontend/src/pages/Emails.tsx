import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Send,
  Eye,
  Calendar,
  Loader2,
} from "lucide-react";
import { EmailStatus } from "@/types";
import { format } from "date-fns";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { emailsApi } from "@/lib/api/emails.api";
import { listBasicResumesApi } from "@/lib/api/resumes.api";
import { toast } from "sonner";

const statusConfig: Record<EmailStatus, { icon: React.ElementType; variant: "success" | "warning" | "error" | "secondary"; label: string }> = {
  scheduled: { icon: Clock, variant: "warning", label: "Scheduled" },
  sent: { icon: Send, variant: "success", label: "Sent" },
  delivered: { icon: CheckCircle2, variant: "success", label: "Delivered" },
  opened: { icon: Eye, variant: "success", label: "Opened" },
  failed: { icon: AlertCircle, variant: "error", label: "Failed" },
};

type EmailListItem = {
  id: string;
  resumeId: string;
  resumeName: string;
  recipient: string;
  scheduledFor?: Date;
  status: EmailStatus;
};

const normalizeEmailStatus = (value?: string): EmailStatus => {
  const status = value?.toLowerCase();
  if (status === "scheduled" || status === "sent" || status === "delivered" || status === "opened" || status === "failed") {
    return status;
  }
  return "scheduled";
};

export default function Emails() {
  const resumesQuery = useQuery({
    queryKey: ["emails", "resumes"],
    queryFn: () => listBasicResumesApi(),
  });

  const emailsQuery = useQuery({
    queryKey: ["emails", "list"],
    queryFn: () => emailsApi.listEmails(),
  });

  const emailItems = useMemo<EmailListItem[]>(() => {
    const resumeMap = new Map((resumesQuery.data ?? []).map((resume) => [resume.id, resume.name]));

    return (emailsQuery.data ?? []).map((email) => ({
      id: email.id,
      resumeId: email.resumeId,
      resumeName: resumeMap.get(email.resumeId) ?? "Unknown Resume",
      recipient: email.to,
      scheduledFor: email.scheduledAt ? new Date(email.scheduledAt) : undefined,
      status: normalizeEmailStatus(email.status),
    }));
  }, [emailsQuery.data, resumesQuery.data]);

  const stats = useMemo(
    () => ({
      scheduled: emailItems.filter((email) => email.status === "scheduled").length,
      sent: emailItems.filter((email) => email.status === "sent").length,
      delivered: emailItems.filter((email) => email.status === "delivered").length,
      failed: emailItems.filter((email) => email.status === "failed").length,
    }),
    [emailItems],
  );

  const handleCancel = (emailId: string) => {
    void emailId;
    toast.info("Email cancel is not available yet");
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Email Scheduling</h1>
            <p className="text-muted-foreground mt-1">
              Schedule and track your resume submissions.
            </p>
          </div>
          <Button variant="hero" onClick={() => toast.info("Email scheduling API is not available yet")}>
            <Plus className="mr-2 h-4 w-4" />
            Schedule Email
          </Button>
        </div>

        {(emailsQuery.isError || resumesQuery.isError) && (
          <Card variant="flat" className="border-destructive/30">
            <CardContent className="py-4 text-sm text-destructive">
              {[emailsQuery.error, resumesQuery.error]
                .find((error): error is Error => error instanceof Error)
                ?.message ?? "Failed to load email data"}
            </CardContent>
          </Card>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Scheduled", count: stats.scheduled, icon: Clock, color: "text-status-warning" },
            { label: "Sent", count: stats.sent, icon: Send, color: "text-tier-pro" },
            { label: "Delivered", count: stats.delivered, icon: CheckCircle2, color: "text-status-success" },
            { label: "Failed", count: stats.failed, icon: AlertCircle, color: "text-status-error" },
          ].map((stat) => (
            <Card key={stat.label} variant="default">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold mt-1">{stat.count}</p>
                  </div>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Email List */}
        <Card variant="default">
          <CardHeader>
            <CardTitle>All Scheduled Emails</CardTitle>
            <CardDescription>View and manage your email submissions</CardDescription>
          </CardHeader>
          <CardContent>
            {emailsQuery.isLoading || resumesQuery.isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : emailItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
                  <Mail className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No scheduled emails</h3>
                <p className="text-muted-foreground text-center mb-6">
                  Schedule your first email submission to get started.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {emailItems.map((email, index) => {
                  const status = statusConfig[email.status];
                  const StatusIcon = status.icon;

                  return (
                    <div
                      key={email.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-border hover:bg-secondary/30 transition-colors animate-slide-up"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <div className="flex items-start sm:items-center gap-4">
                        <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                          <Mail className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">{email.recipient}</p>
                          <p className="text-sm text-muted-foreground">{email.resumeName}</p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {email.scheduledFor
                              ? format(email.scheduledFor, "MMM d, yyyy 'at' h:mm a")
                              : "Not scheduled"}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 mt-4 sm:mt-0">
                        <Badge variant={status.variant}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {status.label}
                        </Badge>
                        {email.status === 'scheduled' && (
                          <Button variant="outline" size="sm" onClick={() => handleCancel(email.id)}>
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

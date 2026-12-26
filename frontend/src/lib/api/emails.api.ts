import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type EmailJobDto = {
  id: string;
  resumeId: string;
  to: string;
  subject?: string;
  scheduledAt?: string;
  sentAt?: string;
  status?: string;
};

export const emailsApi = {
  listEmails: () => throwFeatureNotSupported("emails.list"),
  scheduleEmail: (_input: Partial<EmailJobDto>) => throwFeatureNotSupported("emails.schedule"),
  cancelEmail: (_id: string) => throwFeatureNotSupported("emails.cancel"),
  resendEmail: (_id: string) => throwFeatureNotSupported("emails.resend"),
};

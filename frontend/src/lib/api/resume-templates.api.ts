import { api } from "@/lib/api/http";

export type ResumeTemplateDto = {
  id: string;
  name: string;
  description: string;
  version: string;
  isDeprecated?: boolean;
};

export const listResumeTemplatesApi = () => api.get<ResumeTemplateDto[]>("/resume-templates");

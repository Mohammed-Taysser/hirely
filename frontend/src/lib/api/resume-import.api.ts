import { createResumeApi } from "@/lib/api/resumes.api";
import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type ResumeImportParseResultDto = {
  suggestedName?: string;
  data: Record<string, unknown>;
  templateId?: string;
  templateVersion?: string | null;
};

export const resumeImportApi = {
  parseUploadedResume: (_input: { fileName: string; mimeType: string; contentBase64: string }) =>
    throwFeatureNotSupported("resume.import.parse"),
  createImportedResume: createResumeApi,
  importFromLinkedIn: (_input: { profileUrl: string }) =>
    throwFeatureNotSupported("resume.import.linkedin"),
};

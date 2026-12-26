import { listBasicResumesApi } from "@/lib/api/resumes.api";
import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type AiAssistantSuggestionDto = {
  id: string;
  title: string;
  description: string;
  confidence?: number;
};

export const aiToolsApi = {
  listResumes: listBasicResumesApi,
  autoFillResumeSections: (_input: {
    resumeId: string;
    jobDescription?: string;
  }) => throwFeatureNotSupported("aiTools.autoFill"),
  matchResumeToJob: (_input: { resumeId: string; jobDescription: string }) =>
    throwFeatureNotSupported("aiTools.jobMatch"),
  analyzeAtsScore: (_input: { resumeId: string; jobDescription?: string }) =>
    throwFeatureNotSupported("aiTools.atsScore"),
  rewriteSection: (_input: {
    resumeId: string;
    sectionId?: string;
    text: string;
    tone?: string;
  }) => throwFeatureNotSupported("aiTools.rewrite"),
  tailorResumeForJob: (_input: { resumeId: string; jobDescription: string }) =>
    throwFeatureNotSupported("aiTools.tailor"),
  generateInterviewPrep: (_input: {
    role: string;
    skills?: string;
    experience?: string;
    jobDescription?: string;
  }) => throwFeatureNotSupported("aiTools.interviewPrep"),
};

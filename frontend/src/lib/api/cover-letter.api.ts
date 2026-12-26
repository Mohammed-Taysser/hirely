import { getResumeByIdApi, listBasicResumesApi } from "@/lib/api/resumes.api";
import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type CoverLetterTone = "professional" | "enthusiastic" | "confident" | "conversational";

export type CoverLetterDraftDto = {
  id: string;
  resumeId: string;
  companyName: string;
  jobTitle: string;
  tone: CoverLetterTone;
  content: string;
  createdAt?: string;
  updatedAt?: string;
};

export type GenerateCoverLetterInput = {
  resumeId: string;
  companyName: string;
  jobTitle: string;
  jobDescription?: string;
  tone?: CoverLetterTone;
};

export const coverLetterApi = {
  listResumes: listBasicResumesApi,
  getResumeById: getResumeByIdApi,
  generateCoverLetter: (_input: GenerateCoverLetterInput) =>
    throwFeatureNotSupported("coverLetter.generate"),
  listDrafts: () => throwFeatureNotSupported("coverLetter.drafts.list"),
  saveDraft: (_input: Partial<CoverLetterDraftDto>) =>
    throwFeatureNotSupported("coverLetter.drafts.save"),
  deleteDraft: (_draftId: string) => throwFeatureNotSupported("coverLetter.drafts.delete"),
};

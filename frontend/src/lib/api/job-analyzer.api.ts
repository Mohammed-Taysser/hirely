import { getResumeByIdApi, listBasicResumesApi } from "@/lib/api/resumes.api";
import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type JobAnalyzerSuggestionType = "match" | "missing" | "improvement";
export type JobAnalyzerPriority = "high" | "medium" | "low";

export type JobAnalyzerSuggestionDto = {
  type: JobAnalyzerSuggestionType;
  category: string;
  message: string;
  priority: JobAnalyzerPriority;
};

export type JobAnalyzerResultDto = {
  matchScore: number;
  suggestions: JobAnalyzerSuggestionDto[];
  matchedSkills: string[];
  missingSkills: string[];
  keywordMatches: Array<{
    keyword: string;
    found: boolean;
  }>;
};

export type AnalyzeJobDescriptionInput = {
  resumeId: string;
  jobDescription: string;
};

export const jobAnalyzerApi = {
  listResumes: listBasicResumesApi,
  getResumeById: getResumeByIdApi,
  analyzeJobDescription: (_input: AnalyzeJobDescriptionInput) =>
    throwFeatureNotSupported("jobAnalyzer.analyze"),
  listAnalysisHistory: () => throwFeatureNotSupported("jobAnalyzer.history.list"),
  deleteAnalysisHistoryItem: (_analysisId: string) =>
    throwFeatureNotSupported("jobAnalyzer.history.delete"),
};

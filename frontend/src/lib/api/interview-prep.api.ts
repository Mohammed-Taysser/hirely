import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type InterviewQuestionCategory =
  | "behavioral"
  | "technical"
  | "situational"
  | "role-specific";

export type InterviewQuestionDto = {
  id: string;
  category: InterviewQuestionCategory;
  question: string;
  tip: string;
};

export type GenerateInterviewQuestionsInput = {
  role: string;
  skills?: string;
  experience?: string;
  jobDescription?: string;
};

export const interviewPrepApi = {
  generateQuestions: (_input: GenerateInterviewQuestionsInput) =>
    throwFeatureNotSupported("interviewPrep.generateQuestions"),
  listSavedQuestionSets: () => throwFeatureNotSupported("interviewPrep.savedSets.list"),
  saveQuestionSet: (_input: {
    title: string;
    role: string;
    questions: InterviewQuestionDto[];
  }) => throwFeatureNotSupported("interviewPrep.savedSets.save"),
  deleteQuestionSet: (_setId: string) =>
    throwFeatureNotSupported("interviewPrep.savedSets.delete"),
};

import {
  createResumeApi,
  deleteResumeApi,
  listBasicResumesApi,
  listResumesApi,
  updateResumeApi,
  setDefaultResumeApi,
} from "@/lib/api/resumes.api";

export const resumesPageApi = {
  listResumes: listResumesApi,
  listBasicResumes: listBasicResumesApi,
  createResume: createResumeApi,
  updateResume: updateResumeApi,
  deleteResume: deleteResumeApi,
  setDefaultResume: setDefaultResumeApi,
};

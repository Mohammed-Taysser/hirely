import { getResumeByIdApi, updateResumeApi } from "@/lib/api/resumes.api";

export type ResumeSectionPatchInput = {
  sectionKey: string;
  content: unknown;
};

export const resumeSectionsApi = {
  getResumeById: getResumeByIdApi,
  patchSection: async (resumeId: string, input: ResumeSectionPatchInput) => {
    const resume = await getResumeByIdApi(resumeId);
    const nextData = {
      ...(resume.data ?? {}),
      [input.sectionKey]: input.content,
    } as Record<string, unknown>;

    return updateResumeApi(resumeId, { data: nextData });
  },
  reorderSections: async (resumeId: string, sectionOrder: string[]) => {
    const resume = await getResumeByIdApi(resumeId);
    const nextData = {
      ...(resume.data ?? {}),
      _sectionOrder: sectionOrder,
    } as Record<string, unknown>;

    return updateResumeApi(resumeId, { data: nextData });
  },
};

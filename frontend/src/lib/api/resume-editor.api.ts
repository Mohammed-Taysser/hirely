import {
  createResumeApi,
  deleteResumeApi,
  getResumeByIdApi,
  listResumeSnapshotsApi,
  setDefaultResumeApi,
  updateResumeApi,
} from "@/lib/api/resumes.api";
import {
  enqueueResumeExportApi,
  getResumeExportStatusApi,
  listResumeExportsApi,
} from "@/lib/api/resumes.api";
import { retryFailedExportApi, retryFailedExportEmailJobApi } from "@/lib/api/exports.api";

export const resumeEditorApi = {
  createResume: createResumeApi,
  getResumeById: getResumeByIdApi,
  updateResume: updateResumeApi,
  deleteResume: deleteResumeApi,
  setDefaultResume: setDefaultResumeApi,
  listSnapshots: listResumeSnapshotsApi,
  listExports: listResumeExportsApi,
  enqueueExport: enqueueResumeExportApi,
  getExportStatus: getResumeExportStatusApi,
  retryFailedExport: retryFailedExportApi,
  retryFailedExportEmailJob: retryFailedExportEmailJobApi,
};

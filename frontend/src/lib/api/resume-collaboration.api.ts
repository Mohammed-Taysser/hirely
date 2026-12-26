import { getResumeByIdApi, listResumeSnapshotsApi } from "@/lib/api/resumes.api";
import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type ResumeCommentDto = {
  id: string;
  resumeId: string;
  authorId: string;
  message: string;
  createdAt: string;
};

export type ResumeShareLinkDto = {
  id: string;
  resumeId: string;
  url: string;
  expiresAt?: string | null;
  allowComments?: boolean;
  createdAt?: string;
};

export const resumeCollaborationApi = {
  getResumeById: getResumeByIdApi,
  listSnapshots: listResumeSnapshotsApi,
  listComments: (_resumeId: string) => throwFeatureNotSupported("resume.comments.list"),
  createComment: (_resumeId: string, _input: { message: string }) =>
    throwFeatureNotSupported("resume.comments.create"),
  updateComment: (_resumeId: string, _commentId: string, _input: { message: string }) =>
    throwFeatureNotSupported("resume.comments.update"),
  deleteComment: (_resumeId: string, _commentId: string) =>
    throwFeatureNotSupported("resume.comments.delete"),
  createShareLink: (_resumeId: string, _input?: { expiresAt?: string; allowComments?: boolean }) =>
    throwFeatureNotSupported("resume.sharing.create"),
  revokeShareLink: (_resumeId: string, _shareLinkId: string) =>
    throwFeatureNotSupported("resume.sharing.revoke"),
  listLiveCursors: (_resumeId: string) => throwFeatureNotSupported("resume.collab.cursors.list"),
};

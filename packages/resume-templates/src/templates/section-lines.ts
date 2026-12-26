import type { ResumeViewModel } from "@hirely/resume-core";

export const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const joinParts = (parts: Array<string | null | undefined>, separator = " • "): string =>
  parts
    .filter((part): part is string => typeof part === "string" && part.length > 0)
    .join(separator);

export const renderSectionLines = (
  lines: string[],
  className = "summary-text",
): string =>
  lines.map((line) => `<p class="${className}">${escapeHtml(line)}</p>`).join("\n");

export const educationLines = (viewModel: ResumeViewModel, separator = " - "): string[] =>
  viewModel.sections
    .filter((section) => section.type === "education")
    .map((section) =>
      joinParts([
        joinParts([section.degree, section.field]),
        section.institution,
        joinParts([section.startDateLabel, section.endDateLabel], separator),
      ]),
    )
    .filter(Boolean);

export const projectLines = (viewModel: ResumeViewModel, separator = " - "): string[] =>
  viewModel.sections
    .filter((section) => section.type === "project")
    .map((section) =>
      joinParts([
        section.name,
        section.summary ?? null,
        joinParts([section.startDateLabel, section.endDateLabel], separator),
      ]),
    )
    .filter(Boolean);

export const skillsLines = (viewModel: ResumeViewModel): string[] => {
  const skills = viewModel.sections
    .filter((section) => section.type === "skills")
    .flatMap((section) => section.items);
  return skills.length > 0 ? [skills.join(" • ")] : [];
};

export const certificationLines = (
  viewModel: ResumeViewModel,
  separator = " - ",
): string[] =>
  viewModel.sections
    .filter((section) => section.type === "certification")
    .map((section) =>
      joinParts([
        section.name,
        section.issuer ?? null,
        joinParts([section.dateLabel, section.expiryDateLabel], separator),
        section.credentialId ? `ID: ${section.credentialId}` : null,
      ]),
    )
    .filter(Boolean);

export const courseLines = (viewModel: ResumeViewModel): string[] =>
  viewModel.sections
    .filter((section) => section.type === "course")
    .map((section) =>
      joinParts([
        section.name,
        section.provider ?? null,
        section.completionDateLabel ?? null,
        section.skills.length > 0 ? section.skills.join(", ") : null,
      ]),
    )
    .filter(Boolean);

export const languageLines = (viewModel: ResumeViewModel): string[] =>
  viewModel.sections
    .filter((section) => section.type === "language")
    .map((section) => joinParts([section.language, section.proficiency ?? null]))
    .filter(Boolean);

export const volunteerLines = (
  viewModel: ResumeViewModel,
  separator = " - ",
): string[] =>
  viewModel.sections
    .filter((section) => section.type === "volunteer")
    .map((section) =>
      joinParts([
        joinParts([section.role ?? null, section.organization], " @ "),
        section.cause ?? null,
        section.description ?? null,
        joinParts([section.startDateLabel, section.endDateLabel], separator),
      ]),
    )
    .filter(Boolean);

export const publicationLines = (viewModel: ResumeViewModel): string[] =>
  viewModel.sections
    .filter((section) => section.type === "publication")
    .map((section) =>
      joinParts([
        section.title,
        section.publisher ?? null,
        section.authors ?? null,
        section.dateLabel ?? null,
        section.kind ?? null,
        section.doi ?? null,
        section.url ?? null,
        section.description ?? null,
      ]),
    )
    .filter(Boolean);

export const referenceLines = (viewModel: ResumeViewModel): string[] =>
  viewModel.sections
    .filter((section) => section.type === "reference")
    .map((section) =>
      joinParts([
        section.name,
        section.title ?? null,
        section.company ?? null,
        section.relationship ?? null,
        section.email ?? null,
        section.phone ?? null,
        section.linkedin ?? null,
      ]),
    )
    .filter(Boolean);

export const awardLines = (viewModel: ResumeViewModel): string[] =>
  viewModel.sections
    .filter((section) => section.type === "award")
    .map((section) =>
      joinParts([
        section.title,
        section.issuer ?? null,
        section.dateLabel ?? null,
        section.description ?? null,
        section.url ?? null,
      ]),
    )
    .filter(Boolean);

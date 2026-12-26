import type { ResumeViewModel } from "@hirely/resume-core";

import type { TemplateDefinition, TemplateThemeConfig } from "../types";

type StyledTemplateConfig = {
  id: string;
  name: string;
  description: string;
  version?: string;
  defaultTheme: TemplateThemeConfig;
  summaryLabel?: string;
  experienceLabel?: string;
  dateSeparator?: string;
  style: {
    pageBackground: string;
    sheetBackground: string;
    sheetBorder: string;
    sheetShadow?: string;
    sheetRadius?: string;
    headerBackground: string;
    headerColor: string;
    sectionTitleColor: string;
    itemBackground: string;
    itemBorder: string;
    roleColor?: string;
    companyColor?: string;
    dateColor?: string;
  };
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const renderSummary = (viewModel: ResumeViewModel): string =>
  viewModel.sections
    .filter((section) => section.type === "summary")
    .map((section) => `<p class="summary-text">${escapeHtml(section.text)}</p>`)
    .join("\n");

const renderExperience = (
  viewModel: ResumeViewModel,
  separator: string,
): string =>
  viewModel.sections
    .filter((section) => section.type === "experience")
    .map((section) => {
      const dates = [section.startDateLabel, section.endDateLabel]
        .filter(Boolean)
        .join(separator);

      return `
      <article class="experience-item">
        <div class="experience-top">
          <h3>${escapeHtml(section.role)}</h3>
          ${dates ? `<span class="experience-dates">${escapeHtml(dates)}</span>` : ""}
        </div>
        <div class="experience-company">${escapeHtml(section.company)}</div>
      </article>`;
    })
    .join("\n");

const renderEducation = (
  viewModel: ResumeViewModel,
  separator: string,
): string =>
  viewModel.sections
    .filter((section) => section.type === "education")
    .map((section) => {
      const dates = [section.startDateLabel, section.endDateLabel]
        .filter(Boolean)
        .join(separator);
      const degree = [section.degree, section.field].filter(Boolean).join(" • ");

      return `
      <article class="experience-item">
        <div class="experience-top">
          <h3>${escapeHtml(degree || section.degree)}</h3>
          ${dates ? `<span class="experience-dates">${escapeHtml(dates)}</span>` : ""}
        </div>
        <div class="experience-company">${escapeHtml(section.institution)}</div>
      </article>`;
    })
    .join("\n");

const renderProjects = (
  viewModel: ResumeViewModel,
  separator: string,
): string =>
  viewModel.sections
    .filter((section) => section.type === "project")
    .map((section) => {
      const dates = [section.startDateLabel, section.endDateLabel]
        .filter(Boolean)
        .join(separator);

      return `
      <article class="experience-item">
        <div class="experience-top">
          <h3>${escapeHtml(section.name)}</h3>
          ${dates ? `<span class="experience-dates">${escapeHtml(dates)}</span>` : ""}
        </div>
        ${
          section.summary
            ? `<div class="experience-company">${escapeHtml(section.summary)}</div>`
            : ""
        }
      </article>`;
    })
    .join("\n");

const renderSkills = (viewModel: ResumeViewModel): string => {
  const skills = viewModel.sections
    .filter((section) => section.type === "skills")
    .flatMap((section) => section.items);

  if (skills.length === 0) {
    return "";
  }

  return `<p class="summary-text">${escapeHtml(skills.join(" • "))}</p>`;
};

const renderCertifications = (
  viewModel: ResumeViewModel,
  separator: string,
): string =>
  viewModel.sections
    .filter((section) => section.type === "certification")
    .map((section) => {
      const dates = [section.dateLabel, section.expiryDateLabel]
        .filter(Boolean)
        .join(separator);
      const issuer = section.issuer ? ` • ${section.issuer}` : "";
      const credentialId = section.credentialId ? ` (${section.credentialId})` : "";
      return `<p class="summary-text">${escapeHtml(`${section.name}${issuer}${credentialId}`)}${
        dates ? ` • ${escapeHtml(dates)}` : ""
      }</p>`;
    })
    .join("\n");

const renderCourses = (
  viewModel: ResumeViewModel,
): string =>
  viewModel.sections
    .filter((section) => section.type === "course")
    .map((section) => {
      const provider = section.provider ? ` • ${section.provider}` : "";
      const completion = section.completionDateLabel ? ` • ${section.completionDateLabel}` : "";
      const skills = section.skills.length > 0 ? ` • ${section.skills.join(", ")}` : "";
      return `<p class="summary-text">${escapeHtml(`${section.name}${provider}${completion}${skills}`)}</p>`;
    })
    .join("\n");

const renderLanguages = (viewModel: ResumeViewModel): string =>
  viewModel.sections
    .filter((section) => section.type === "language")
    .map((section) => {
      const proficiency = section.proficiency ? ` (${section.proficiency})` : "";
      return `<p class="summary-text">${escapeHtml(`${section.language}${proficiency}`)}</p>`;
    })
    .join("\n");

const renderVolunteering = (
  viewModel: ResumeViewModel,
  separator: string,
): string =>
  viewModel.sections
    .filter((section) => section.type === "volunteer")
    .map((section) => {
      const dates = [section.startDateLabel, section.endDateLabel]
        .filter(Boolean)
        .join(separator);
      const title = [section.role, section.organization].filter(Boolean).join(" @ ");
      const cause = section.cause ? ` • ${section.cause}` : "";
      const description = section.description ? ` • ${section.description}` : "";
      return `<p class="summary-text">${escapeHtml(`${title}${cause}${description}`)}${
        dates ? ` • ${escapeHtml(dates)}` : ""
      }</p>`;
    })
    .join("\n");

const renderPublications = (viewModel: ResumeViewModel): string =>
  viewModel.sections
    .filter((section) => section.type === "publication")
    .map((section) => {
      const meta = [section.publisher, section.dateLabel, section.kind].filter(Boolean).join(" • ");
      const aux = [section.authors, section.doi, section.url].filter(Boolean).join(" • ");
      const description = section.description ? ` • ${section.description}` : "";
      return `<p class="summary-text">${escapeHtml(section.title)}${
        meta ? ` • ${escapeHtml(meta)}` : ""
      }${aux ? ` • ${escapeHtml(aux)}` : ""}${escapeHtml(description)}</p>`;
    })
    .join("\n");

const renderReferences = (viewModel: ResumeViewModel): string =>
  viewModel.sections
    .filter((section) => section.type === "reference")
    .map((section) => {
      const line = [section.title, section.company, section.relationship].filter(Boolean).join(" • ");
      const contacts = [section.email, section.phone, section.linkedin].filter(Boolean).join(" • ");
      return `<p class="summary-text">${escapeHtml(section.name)}${
        line ? ` • ${escapeHtml(line)}` : ""
      }${contacts ? ` • ${escapeHtml(contacts)}` : ""}</p>`;
    })
    .join("\n");

const renderAwards = (viewModel: ResumeViewModel): string =>
  viewModel.sections
    .filter((section) => section.type === "award")
    .map((section) => {
      const meta = [section.issuer, section.dateLabel].filter(Boolean).join(" • ");
      const aux = [section.description, section.url].filter(Boolean).join(" • ");
      return `<p class="summary-text">${escapeHtml(section.title)}${
        meta ? ` • ${escapeHtml(meta)}` : ""
      }${aux ? ` • ${escapeHtml(aux)}` : ""}</p>`;
    })
    .join("\n");

export const createStyledTemplate = (
  config: StyledTemplateConfig,
): TemplateDefinition => ({
  id: config.id,
  name: config.name,
  description: config.description,
  version: config.version ?? "1.0.0",
  defaultThemeConfig: config.defaultTheme,
  renderHtml(viewModel, theme = config.defaultTheme) {
    const { meta } = viewModel;
    const summaryBlocks = renderSummary(viewModel);
    const experienceBlocks = renderExperience(
      viewModel,
      config.dateSeparator ?? " - ",
    );
    const educationBlocks = renderEducation(
      viewModel,
      config.dateSeparator ?? " - ",
    );
    const projectBlocks = renderProjects(
      viewModel,
      config.dateSeparator ?? " - ",
    );
    const skillsBlock = renderSkills(viewModel);
    const certificationsBlock = renderCertifications(
      viewModel,
      config.dateSeparator ?? " - ",
    );
    const coursesBlock = renderCourses(viewModel);
    const languagesBlock = renderLanguages(viewModel);
    const volunteerBlock = renderVolunteering(
      viewModel,
      config.dateSeparator ?? " - ",
    );
    const publicationsBlock = renderPublications(viewModel);
    const referencesBlock = renderReferences(viewModel);
    const awardsBlock = renderAwards(viewModel);

    return `<!doctype html>
<html lang="${meta.language ?? "en"}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(meta.title || "Resume")}</title>
  <style>
    :root {
      --primary-color: ${theme.primaryColor};
      --accent-color: ${theme.accentColor};
      --font-family: ${theme.fontFamily};
      --font-size: ${theme.fontSize};
    }

    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      font-family: var(--font-family);
      font-size: var(--font-size);
      color: var(--primary-color);
      background: ${config.style.pageBackground};
      padding: 28px;
      line-height: 1.5;
    }

    .sheet {
      background: ${config.style.sheetBackground};
      border: ${config.style.sheetBorder};
      border-radius: ${config.style.sheetRadius ?? "12px"};
      box-shadow: ${config.style.sheetShadow ?? "none"};
      overflow: hidden;
    }

    .header {
      background: ${config.style.headerBackground};
      color: ${config.style.headerColor};
      padding: 24px 28px;
    }

    .name {
      margin: 0;
      color: ${config.style.headerColor};
      font-size: 30px;
      line-height: 1.1;
      letter-spacing: .02em;
      font-weight: 800;
    }

    .content {
      padding: 22px 28px 26px 28px;
    }

    .section {
      margin-bottom: 18px;
    }

    .section-title {
      margin: 0 0 8px 0;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: .08em;
      color: ${config.style.sectionTitleColor};
      font-weight: 700;
    }

    .summary-text {
      margin: 0;
    }

    .experience-item {
      background: ${config.style.itemBackground};
      border: ${config.style.itemBorder};
      border-radius: 8px;
      padding: 9px 10px;
      margin-bottom: 9px;
    }

    .experience-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
    }

    .experience-top h3 {
      margin: 0;
      font-size: 14px;
      color: ${config.style.roleColor ?? "var(--primary-color)"};
    }

    .experience-company {
      margin-top: 2px;
      color: ${config.style.companyColor ?? "var(--primary-color)"};
      font-weight: 500;
    }

    .experience-dates {
      color: ${config.style.dateColor ?? "#6B7280"};
      font-size: 11px;
      white-space: nowrap;
    }
  </style>
</head>
<body>
  <main class="sheet">
    <header class="header">
      <h1 class="name">${escapeHtml(meta.title || "Resume")}</h1>
    </header>

    <section class="content">
      ${
        summaryBlocks
          ? `<section class="section">
        <h2 class="section-title">${escapeHtml(config.summaryLabel ?? "Summary")}</h2>
        ${summaryBlocks}
      </section>`
          : ""
      }

      ${
        experienceBlocks
          ? `<section class="section">
        <h2 class="section-title">${escapeHtml(config.experienceLabel ?? "Experience")}</h2>
        ${experienceBlocks}
      </section>`
          : ""
      }

      ${
        educationBlocks
          ? `<section class="section">
        <h2 class="section-title">Education</h2>
        ${educationBlocks}
      </section>`
          : ""
      }

      ${
        projectBlocks
          ? `<section class="section">
        <h2 class="section-title">Projects</h2>
        ${projectBlocks}
      </section>`
          : ""
      }

      ${
        skillsBlock
          ? `<section class="section">
        <h2 class="section-title">Skills</h2>
        ${skillsBlock}
      </section>`
          : ""
      }

      ${
        certificationsBlock
          ? `<section class="section">
        <h2 class="section-title">Certifications</h2>
        ${certificationsBlock}
      </section>`
          : ""
      }

      ${
        coursesBlock
          ? `<section class="section">
        <h2 class="section-title">Courses</h2>
        ${coursesBlock}
      </section>`
          : ""
      }

      ${
        languagesBlock
          ? `<section class="section">
        <h2 class="section-title">Languages</h2>
        ${languagesBlock}
      </section>`
          : ""
      }

      ${
        volunteerBlock
          ? `<section class="section">
        <h2 class="section-title">Volunteer</h2>
        ${volunteerBlock}
      </section>`
          : ""
      }

      ${
        publicationsBlock
          ? `<section class="section">
        <h2 class="section-title">Publications</h2>
        ${publicationsBlock}
      </section>`
          : ""
      }

      ${
        referencesBlock
          ? `<section class="section">
        <h2 class="section-title">References</h2>
        ${referencesBlock}
      </section>`
          : ""
      }

      ${
        awardsBlock
          ? `<section class="section">
        <h2 class="section-title">Awards</h2>
        ${awardsBlock}
      </section>`
          : ""
      }
    </section>
  </main>
</body>
</html>`;
  },
});

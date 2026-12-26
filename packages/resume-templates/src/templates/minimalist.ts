import type { TemplateDefinition, TemplateThemeConfig } from "../types";
import {
  awardLines,
  certificationLines,
  courseLines,
  escapeHtml,
  languageLines,
  projectLines,
  publicationLines,
  referenceLines,
  renderSectionLines,
  skillsLines,
  volunteerLines,
} from "./section-lines";

const defaultTheme: TemplateThemeConfig = {
  primaryColor: "#374151",
  accentColor: "#10B981",
  fontFamily: "'Georgia', serif",
  fontSize: "11px",
};

export const minimalistTemplate: TemplateDefinition = {
  id: "minimalist",
  name: "Minimalist",
  description: "Elegant serif-based layout for a refined professional look.",
  version: "1.0.0",
  defaultThemeConfig: defaultTheme,
  renderHtml(viewModel, theme = defaultTheme) {
    const { meta, sections } = viewModel;

    const summaryBlocks = sections
      .filter((s) => s.type === "summary")
      .map((s) => `<p class="summary-text">${escapeHtml(s.text)}</p>`)
      .join("\n");

    const experienceBlocks = sections
      .filter((s) => s.type === "experience")
      .map((s) => {
        const dates: string[] = [];
        if (s.startDateLabel) dates.push(escapeHtml(s.startDateLabel));
        if (s.endDateLabel) dates.push(escapeHtml(s.endDateLabel));
        const datesText = dates.join(" - ");

        return `
        <div class="experience-item">
          <div class="experience-meta">
            <span class="experience-company">${escapeHtml(s.company)}</span>
            ${datesText ? `<span class="experience-dates">${datesText}</span>` : ""}
          </div>
          <div class="experience-role">${escapeHtml(s.role)}</div>
        </div>`;
      })
      .join("\n");

    const educationBlocks = sections
      .filter((s) => s.type === "education")
      .map((s) => {
        const degree = [s.degree, s.field].filter(Boolean).join(" • ");
        const dates = [s.startDateLabel, s.endDateLabel].filter(Boolean).join(" - ");

        return `
        <div class="experience-item">
          <div class="experience-meta">
            <span class="experience-company">${escapeHtml(s.institution)}</span>
            ${dates ? `<span class="experience-dates">${escapeHtml(dates)}</span>` : ""}
          </div>
          <div class="experience-role">${escapeHtml(degree || s.degree)}</div>
        </div>`;
      })
      .join("\n");

    const projectBlocks = renderSectionLines(projectLines(viewModel));
    const skillsBlock = renderSectionLines(skillsLines(viewModel));
    const certificationsBlock = renderSectionLines(certificationLines(viewModel));
    const coursesBlock = renderSectionLines(courseLines(viewModel));
    const languagesBlock = renderSectionLines(languageLines(viewModel));
    const volunteerBlock = renderSectionLines(volunteerLines(viewModel));
    const publicationsBlock = renderSectionLines(publicationLines(viewModel));
    const referencesBlock = renderSectionLines(referenceLines(viewModel));
    const awardsBlock = renderSectionLines(awardLines(viewModel));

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

    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      font-family: var(--font-family);
      font-size: var(--font-size);
      color: var(--primary-color);
    }

    body {
      padding: 48px;
      line-height: 1.6;
      max-width: 800px;
      margin: 0 auto;
    }

    h1 {
      font-size: 28px;
      font-weight: normal;
      margin: 0 0 24px 0;
      text-align: center;
      letter-spacing: 0.05em;
    }

    .section {
      margin-bottom: 32px;
    }

    .section-title {
      font-size: 14px;
      font-style: italic;
      color: var(--accent-color);
      border-bottom: 1px solid #e5e7eb;
      margin-bottom: 12px;
      padding-bottom: 4px;
    }

    .summary-text {
      margin: 0;
      text-align: justify;
    }

    .experience-item {
      margin-bottom: 16px;
    }

    .experience-meta {
      display: flex;
      justify-content: space-between;
      font-weight: bold;
    }

    .experience-role {
      font-style: italic;
      color: #4b5563;
    }

    .experience-dates {
      font-weight: normal;
      font-size: 10px;
      color: #9ca3af;
    }
  </style>
</head>
<body>
  <h1>${escapeHtml(meta.title || "Resume")}</h1>

  ${
    summaryBlocks
      ? `<section class="section">
    <div class="section-title">Profile</div>
    ${summaryBlocks}
  </section>`
      : ""
  }

  ${
    experienceBlocks
      ? `<section class="section">
    <div class="section-title">Experience</div>
    ${experienceBlocks}
  </section>`
      : ""
  }

  ${
    educationBlocks
      ? `<section class="section">
    <div class="section-title">Education</div>
    ${educationBlocks}
  </section>`
      : ""
  }

  ${
    projectBlocks
      ? `<section class="section">
    <div class="section-title">Projects</div>
    ${projectBlocks}
  </section>`
      : ""
  }

  ${
    skillsBlock
      ? `<section class="section">
    <div class="section-title">Skills</div>
    ${skillsBlock}
  </section>`
      : ""
  }

  ${
    certificationsBlock
      ? `<section class="section">
    <div class="section-title">Certifications</div>
    ${certificationsBlock}
  </section>`
      : ""
  }

  ${
    coursesBlock
      ? `<section class="section">
    <div class="section-title">Courses</div>
    ${coursesBlock}
  </section>`
      : ""
  }

  ${
    languagesBlock
      ? `<section class="section">
    <div class="section-title">Languages</div>
    ${languagesBlock}
  </section>`
      : ""
  }

  ${
    volunteerBlock
      ? `<section class="section">
    <div class="section-title">Volunteer</div>
    ${volunteerBlock}
  </section>`
      : ""
  }

  ${
    publicationsBlock
      ? `<section class="section">
    <div class="section-title">Publications</div>
    ${publicationsBlock}
  </section>`
      : ""
  }

  ${
    referencesBlock
      ? `<section class="section">
    <div class="section-title">References</div>
    ${referencesBlock}
  </section>`
      : ""
  }

  ${
    awardsBlock
      ? `<section class="section">
    <div class="section-title">Awards</div>
    ${awardsBlock}
  </section>`
      : ""
  }
</body>
</html>`;
  },
};

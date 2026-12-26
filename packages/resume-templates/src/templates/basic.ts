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
  primaryColor: "#111827",
  accentColor: "#2563EB",
  fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  fontSize: "12px",
};

export const basicTemplate: TemplateDefinition = {
  id: "basic",
  name: "Basic",
  description: "Straightforward resume layout with clean spacing.",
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
        const dates = [s.startDateLabel, s.endDateLabel].filter(Boolean).join(" - ");
        return `
        <article class="experience-item">
          <div class="experience-header">
            <h3>${escapeHtml(s.role)}</h3>
            ${dates ? `<span class="experience-dates">${escapeHtml(dates)}</span>` : ""}
          </div>
          <div class="experience-company">${escapeHtml(s.company)}</div>
        </article>`;
      })
      .join("\n");

    const educationBlocks = sections
      .filter((s) => s.type === "education")
      .map((s) => {
        const degree = [s.degree, s.field].filter(Boolean).join(" • ");
        const dates = [s.startDateLabel, s.endDateLabel].filter(Boolean).join(" - ");
        return `
        <article class="experience-item">
          <div class="experience-header">
            <h3>${escapeHtml(degree || s.degree)}</h3>
            ${dates ? `<span class="experience-dates">${escapeHtml(dates)}</span>` : ""}
          </div>
          <div class="experience-company">${escapeHtml(s.institution)}</div>
        </article>`;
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

    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      font-family: var(--font-family);
      font-size: var(--font-size);
      color: var(--primary-color);
      line-height: 1.5;
      padding: 36px 40px;
    }

    .header {
      margin-bottom: 18px;
      border-bottom: 2px solid #E5E7EB;
      padding-bottom: 10px;
    }
    .name {
      margin: 0;
      font-size: 24px;
      font-weight: 800;
      color: var(--primary-color);
    }
    .section { margin-bottom: 18px; }
    .section-title {
      margin: 0 0 8px 0;
      color: var(--accent-color);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .06em;
      font-size: 12px;
    }
    .summary-text { margin: 0; }
    .experience-item { margin-bottom: 12px; }
    .experience-header {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: baseline;
    }
    .experience-header h3 { margin: 0; font-size: 14px; }
    .experience-company { color: #374151; margin-top: 2px; }
    .experience-dates { color: #6B7280; font-size: 11px; white-space: nowrap; }
  </style>
</head>
<body>
  <header class="header">
    <h1 class="name">${escapeHtml(meta.title || "Resume")}</h1>
  </header>

  ${
    summaryBlocks
      ? `<section class="section">
    <h2 class="section-title">Summary</h2>
    ${summaryBlocks}
  </section>`
      : ""
  }

  ${
    experienceBlocks
      ? `<section class="section">
    <h2 class="section-title">Experience</h2>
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
</body>
</html>`;
  },
};

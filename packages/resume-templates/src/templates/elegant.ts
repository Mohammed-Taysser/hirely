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
  primaryColor: "#1F2937",
  accentColor: "#0F766E",
  fontFamily: "'Cormorant Garamond', Georgia, serif",
  fontSize: "13px",
};

export const elegantTemplate: TemplateDefinition = {
  id: "elegant",
  name: "Elegant",
  description: "Refined serif resume style with subtle separators.",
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
        const dates = [s.startDateLabel, s.endDateLabel].filter(Boolean).join(" — ");
        return `
        <article class="experience-item">
          <div class="experience-top">
            <h3>${escapeHtml(s.role)}</h3>
            ${dates ? `<span>${escapeHtml(dates)}</span>` : ""}
          </div>
          <div class="experience-company">${escapeHtml(s.company)}</div>
        </article>`;
      })
      .join("\n");

    const educationBlocks = sections
      .filter((s) => s.type === "education")
      .map((s) => {
        const degree = [s.degree, s.field].filter(Boolean).join(" • ");
        const dates = [s.startDateLabel, s.endDateLabel].filter(Boolean).join(" — ");
        return `
        <article class="experience-item">
          <div class="experience-top">
            <h3>${escapeHtml(degree || s.degree)}</h3>
            ${dates ? `<span>${escapeHtml(dates)}</span>` : ""}
          </div>
          <div class="experience-company">${escapeHtml(s.institution)}</div>
        </article>`;
      })
      .join("\n");

    const projectBlocks = renderSectionLines(projectLines(viewModel, " — "));
    const skillsBlock = renderSectionLines(skillsLines(viewModel));
    const certificationsBlock = renderSectionLines(certificationLines(viewModel, " — "));
    const coursesBlock = renderSectionLines(courseLines(viewModel));
    const languagesBlock = renderSectionLines(languageLines(viewModel));
    const volunteerBlock = renderSectionLines(volunteerLines(viewModel, " — "));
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
      color: var(--primary-color);
      font-size: var(--font-size);
      line-height: 1.45;
      padding: 42px 52px;
      background: #FFFEFA;
    }
    .frame {
      border: 1px solid #D1D5DB;
      padding: 26px 30px;
    }
    .name {
      margin: 0;
      font-size: 32px;
      letter-spacing: .04em;
      font-weight: 600;
      text-align: center;
      color: var(--accent-color);
    }
    .name-rule {
      margin: 10px auto 24px auto;
      width: 180px;
      border-top: 1px solid #99F6E4;
    }
    .section { margin-bottom: 18px; }
    .section-title {
      margin: 0 0 8px 0;
      font-size: 12px;
      letter-spacing: .16em;
      text-transform: uppercase;
      color: #0F766E;
      font-weight: 700;
    }
    .summary-text { margin: 0; font-size: 15px; }
    .experience-item {
      padding: 9px 0;
      border-top: 1px dashed #D1D5DB;
    }
    .experience-item:last-child { border-bottom: 1px dashed #D1D5DB; }
    .experience-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
    }
    .experience-top h3 { margin: 0; font-size: 17px; font-weight: 600; }
    .experience-top span { font-size: 12px; color: #6B7280; white-space: nowrap; }
    .experience-company { font-style: italic; color: #374151; margin-top: 2px; }
  </style>
</head>
<body>
  <div class="frame">
    <h1 class="name">${escapeHtml(meta.title || "Resume")}</h1>
    <div class="name-rule"></div>

    ${
      summaryBlocks
        ? `<section class="section">
      <h2 class="section-title">Profile</h2>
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
  </div>
</body>
</html>`;
  },
};

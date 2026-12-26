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
  accentColor: "#4F46E5",
  fontFamily: "'Inter', sans-serif",
  fontSize: "12px",
};

export const modernTemplate: TemplateDefinition = {
  id: "modern",
  name: "Modern",
  description: "Bold two-tone design with a dynamic sidebar feel.",
  version: "1.0.0",
  defaultThemeConfig: defaultTheme,
  renderHtml(viewModel, theme = defaultTheme) {
    const { meta, sections } = viewModel;

    const summaryBlocks = sections
      .filter((s) => s.type === "summary")
      .map((s) => `<p>${escapeHtml(s.text)}</p>`)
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
          <div class="experience-header">
            <h3>${escapeHtml(s.role)}</h3>
            <span class="dates">${datesText}</span>
          </div>
          <div class="company">${escapeHtml(s.company)}</div>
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
          <div class="experience-header">
            <h3>${escapeHtml(degree || s.degree)}</h3>
            ${dates ? `<span class="dates">${escapeHtml(dates)}</span>` : ""}
          </div>
          <div class="company">${escapeHtml(s.institution)}</div>
        </div>`;
      })
      .join("\n");

    const projectBlocks = renderSectionLines(projectLines(viewModel), "company");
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
    html, body { margin: 0; padding: 0; font-family: var(--font-family); font-size: var(--font-size); color: var(--primary-color); }

    .container {
      display: grid;
      grid-template-columns: 240px 1fr;
      min-height: 100vh;
    }

    .sidebar {
      background: var(--primary-color);
      color: white;
      padding: 40px 24px;
    }

    .main {
      padding: 40px;
      background: white;
    }

    .name {
      font-size: 24px;
      font-weight: 800;
      margin-bottom: 8px;
      line-height: 1.2;
    }

    .sidebar-section {
      margin-bottom: 24px;
    }

    .sidebar-title {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      opacity: 0.6;
      margin-bottom: 8px;
    }

    .section-title {
      font-size: 16px;
      font-weight: 700;
      color: var(--accent-color);
      border-bottom: 2px solid var(--accent-color);
      margin-bottom: 16px;
      padding-bottom: 4px;
      text-transform: uppercase;
    }

    .experience-item {
      margin-bottom: 20px;
    }

    .experience-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }

    .experience-header h3 {
      margin: 0;
      font-size: 14px;
    }

    .dates {
      font-size: 10px;
      color: #6B7280;
    }

    .company {
      font-weight: 600;
      color: var(--accent-color);
      margin-bottom: 4px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="sidebar">
      <div class="name">${escapeHtml(meta.title || "Resume")}</div>
      <div class="sidebar-section">
        <div class="sidebar-title">Contact</div>
        <div style="font-size: 11px; opacity: 0.9;">Details hidden for privacy</div>
      </div>
    </div>
    <div class="main">
      ${
        summaryBlocks
          ? `<section>
        <div class="section-title">Professional Summary</div>
        ${summaryBlocks}
      </section>`
          : ""
      }

      ${
        experienceBlocks
          ? `<section style="margin-top: 32px;">
        <div class="section-title">Work Experience</div>
        ${experienceBlocks}
      </section>`
          : ""
      }

      ${
        educationBlocks
          ? `<section style="margin-top: 32px;">
        <div class="section-title">Education</div>
        ${educationBlocks}
      </section>`
          : ""
      }

      ${
        projectBlocks
          ? `<section style="margin-top: 32px;">
        <div class="section-title">Projects</div>
        ${projectBlocks}
      </section>`
          : ""
      }

      ${
        skillsBlock
          ? `<section style="margin-top: 32px;">
        <div class="section-title">Skills</div>
        ${skillsBlock}
      </section>`
          : ""
      }

      ${
        certificationsBlock
          ? `<section style="margin-top: 32px;">
        <div class="section-title">Certifications</div>
        ${certificationsBlock}
      </section>`
          : ""
      }

      ${
        coursesBlock
          ? `<section style="margin-top: 32px;">
        <div class="section-title">Courses</div>
        ${coursesBlock}
      </section>`
          : ""
      }

      ${
        languagesBlock
          ? `<section style="margin-top: 32px;">
        <div class="section-title">Languages</div>
        ${languagesBlock}
      </section>`
          : ""
      }

      ${
        volunteerBlock
          ? `<section style="margin-top: 32px;">
        <div class="section-title">Volunteer</div>
        ${volunteerBlock}
      </section>`
          : ""
      }

      ${
        publicationsBlock
          ? `<section style="margin-top: 32px;">
        <div class="section-title">Publications</div>
        ${publicationsBlock}
      </section>`
          : ""
      }

      ${
        referencesBlock
          ? `<section style="margin-top: 32px;">
        <div class="section-title">References</div>
        ${referencesBlock}
      </section>`
          : ""
      }

      ${
        awardsBlock
          ? `<section style="margin-top: 32px;">
        <div class="section-title">Awards</div>
        ${awardsBlock}
      </section>`
          : ""
      }
    </div>
  </div>
</body>
</html>`;
  },
};

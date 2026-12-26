import { buildResumeViewModel, type ResumeData } from "@hirely/resume-core";
import { renderResumeHtml } from "@hirely/resume-templates";

import type { Resume, ResumeSection } from "@/types";

const getSection = (resume: Resume, type: ResumeSection["type"]) =>
  resume.sections.find((section) => section.type === type);

const toTemplateDate = (value?: string): string | undefined => {
  if (!value) {
    return undefined;
  }

  // Handles YYYY-MM and YYYY-MM-DD input formats from editors.
  if (/^\d{4}-\d{2}(-\d{2})?$/.test(value)) {
    return value;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return parsed.toISOString();
};

export const toTemplateResumeData = (resume: Resume): ResumeData => {
  const summary = getSection(resume, "summary");
  const experience = getSection(resume, "experience");
  const education = getSection(resume, "education");
  const skills = getSection(resume, "skills");
  const projects = getSection(resume, "projects");
  const certifications = getSection(resume, "certifications");
  const courses = getSection(resume, "courses");
  const languages = getSection(resume, "languages");
  const volunteer = getSection(resume, "volunteer");
  const publications = getSection(resume, "publications");
  const references = getSection(resume, "references");
  const awards = getSection(resume, "awards");

  const sections: ResumeData["sections"] = {
    summary: {
      type: "summary",
      content: {
        text: typeof summary?.content === "string" ? summary.content : "",
      },
    },
  };

  if (Array.isArray(experience?.content)) {
    experience.content.forEach((item, index) => {
      const company = item?.company?.trim();
      const role = item?.position?.trim();
      if (!company || !role) {
        return;
      }

      sections[`experience_${index + 1}`] = {
        type: "experience",
        content: {
          company,
          role,
          startDate: toTemplateDate(item.startDate),
          endDate: item.current ? undefined : toTemplateDate(item.endDate),
        },
      };
    });
  }

  if (Array.isArray(education?.content)) {
    education.content.forEach((item, index) => {
      const institution = item?.institution?.trim();
      const degree = item?.degree?.trim();
      if (!institution || !degree) {
        return;
      }

      sections[`education_${index + 1}`] = {
        type: "education",
        content: {
          institution,
          degree,
          field: item.field?.trim() || undefined,
          startDate: toTemplateDate(item.startDate),
          endDate: toTemplateDate(item.endDate),
        },
      };
    });
  }

  if (Array.isArray(skills?.content)) {
    const skillItems = skills.content
      .filter((item) => typeof item === "string")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    if (skillItems.length > 0) {
      sections.skills = {
        type: "skills",
        content: {
          items: skillItems,
        },
      };
    }
  }

  if (Array.isArray(projects?.content)) {
    projects.content.forEach((item, index) => {
      const name = item?.name?.trim();
      if (!name) {
        return;
      }

      sections[`project_${index + 1}`] = {
        type: "project",
        content: {
          name,
          summary: item.description?.trim() || undefined,
        },
      };
    });
  }

  if (Array.isArray(certifications?.content)) {
    certifications.content.forEach((item, index) => {
      const name = item?.name?.trim();
      if (!name) {
        return;
      }

      sections[`certification_${index + 1}`] = {
        type: "certification",
        content: {
          name,
          issuer: item.issuer?.trim() || undefined,
          date: toTemplateDate(item.date),
          expiryDate: toTemplateDate(item.expiryDate),
          credentialId: item.credentialId?.trim() || undefined,
        },
      };
    });
  }

  if (Array.isArray(courses?.content)) {
    courses.content.forEach((item, index) => {
      const name = item?.name?.trim();
      if (!name) {
        return;
      }

      sections[`course_${index + 1}`] = {
        type: "course",
        content: {
          name,
          provider: item.provider?.trim() || undefined,
          completionDate: toTemplateDate(item.completionDate),
          skills: Array.isArray(item.skills)
            ? item.skills
                .filter((skill) => typeof skill === "string")
                .map((skill) => skill.trim())
                .filter((skill) => skill.length > 0)
            : undefined,
        },
      };
    });
  }

  if (Array.isArray(languages?.content)) {
    languages.content.forEach((item, index) => {
      const language = item?.language?.trim();
      if (!language) {
        return;
      }

      sections[`language_${index + 1}`] = {
        type: "language",
        content: {
          language,
          proficiency: item.proficiency,
        },
      };
    });
  }

  if (Array.isArray(volunteer?.content)) {
    volunteer.content.forEach((item, index) => {
      const organization = item?.organization?.trim();
      if (!organization) {
        return;
      }

      sections[`volunteer_${index + 1}`] = {
        type: "volunteer",
        content: {
          organization,
          role: item.role?.trim() || undefined,
          startDate: toTemplateDate(item.startDate),
          endDate: item.current ? undefined : toTemplateDate(item.endDate),
          description: item.description?.trim() || undefined,
          cause: item.cause?.trim() || undefined,
        },
      };
    });
  }

  if (Array.isArray(publications?.content)) {
    publications.content.forEach((item, index) => {
      const title = item?.title?.trim();
      if (!title) {
        return;
      }

      sections[`publication_${index + 1}`] = {
        type: "publication",
        content: {
          title,
          authors: item.authors?.trim() || undefined,
          publisher: item.publisher?.trim() || undefined,
          date: toTemplateDate(item.date),
          kind: item.type,
          url: item.url?.trim() || undefined,
          doi: item.doi?.trim() || undefined,
          description: item.description?.trim() || undefined,
        },
      };
    });
  }

  if (Array.isArray(references?.content)) {
    references.content.forEach((item, index) => {
      const name = item?.name?.trim();
      if (!name) {
        return;
      }

      sections[`reference_${index + 1}`] = {
        type: "reference",
        content: {
          name,
          title: item.title?.trim() || undefined,
          company: item.company?.trim() || undefined,
          relationship: item.relationship?.trim() || undefined,
          email: item.email?.trim() || undefined,
          phone: item.phone?.trim() || undefined,
          linkedin: item.linkedin?.trim() || undefined,
        },
      };
    });
  }

  if (Array.isArray(awards?.content)) {
    awards.content.forEach((item, index) => {
      const title = item?.title?.trim();
      if (!title) {
        return;
      }

      sections[`award_${index + 1}`] = {
        type: "award",
        content: {
          title,
          issuer: item.issuer?.trim() || undefined,
          date: toTemplateDate(item.date),
          description: item.description?.trim() || undefined,
          url: item.url?.trim() || undefined,
        },
      };
    });
  }

  return {
    meta: {
      title: resume.title || "Resume",
      language: "en",
    },
    sections,
  };
};

const sampleData: ResumeData = {
  meta: {
    title: "Alex Johnson",
    language: "en",
  },
  sections: {
    summary: {
      type: "summary",
      content: {
        text: "Senior software engineer with 8+ years building high-traffic products. Focused on clean architecture, performance, and mentoring teams across web and platform systems.",
      },
    },
    experience_1: {
      type: "experience",
      content: {
        company: "Hirely",
        role: "Staff Software Engineer",
        startDate: "2024-01-01",
      },
    },
    experience_2: {
      type: "experience",
      content: {
        company: "Orbit Labs",
        role: "Senior Backend Engineer",
        startDate: "2021-03-01",
        endDate: "2023-12-31",
      },
    },
    experience_3: {
      type: "experience",
      content: {
        company: "Acme Corp",
        role: "Software Engineer",
        startDate: "2018-02-01",
        endDate: "2021-02-28",
      },
    },
    experience_4: {
      type: "experience",
      content: {
        company: "Nova Systems",
        role: "Junior Developer",
        startDate: "2016-06-01",
        endDate: "2018-01-31",
      },
    },
    education_1: {
      type: "education",
      content: {
        institution: "University of California, Berkeley",
        degree: "B.Sc. Computer Science",
        field: "Distributed Systems",
        startDate: "2012-09-01",
        endDate: "2016-06-01",
      },
    },
    education_2: {
      type: "education",
      content: {
        institution: "Stanford Continuing Studies",
        degree: "Advanced Program",
        field: "Machine Learning",
        startDate: "2019-01-01",
        endDate: "2019-12-01",
      },
    },
    skills: {
      type: "skills",
      content: {
        items: [
          "TypeScript",
          "React",
          "Node.js",
          "PostgreSQL",
          "Redis",
          "Docker",
          "AWS",
          "CI/CD",
        ],
      },
    },
    project_1: {
      type: "project",
      content: {
        name: "Resume Intelligence Platform",
        summary: "Built AI-assisted resume tailoring with export workflow and analytics.",
        startDate: "2024-03-01",
      },
    },
    project_2: {
      type: "project",
      content: {
        name: "Multi-tenant Notification System",
        summary: "Implemented event-driven email and in-app notification orchestration.",
        startDate: "2022-06-01",
        endDate: "2023-11-01",
      },
    },
    certification_1: {
      type: "certification",
      content: {
        name: "AWS Certified Solutions Architect",
        issuer: "Amazon Web Services",
        date: "2023-05-01",
      },
    },
    course_1: {
      type: "course",
      content: {
        name: "Distributed Systems",
        provider: "MITx",
        completionDate: "2022-11-01",
        skills: ["System Design", "Fault Tolerance"],
      },
    },
    language_1: {
      type: "language",
      content: {
        language: "English",
        proficiency: "native",
      },
    },
    language_2: {
      type: "language",
      content: {
        language: "Spanish",
        proficiency: "advanced",
      },
    },
    volunteer_1: {
      type: "volunteer",
      content: {
        organization: "Code for Good",
        role: "Mentor",
        startDate: "2021-01-01",
        description: "Mentored junior developers in open-source contribution workflow.",
      },
    },
    publication_1: {
      type: "publication",
      content: {
        title: "Designing Reliable Async Job Pipelines",
        publisher: "Engineering Journal",
        date: "2024-08-01",
      },
    },
    reference_1: {
      type: "reference",
      content: {
        name: "Sarah Connor",
        title: "Engineering Director",
        company: "Hirely",
      },
    },
    award_1: {
      type: "award",
      content: {
        title: "Top Performer Award",
        issuer: "Hirely",
        date: "2023-12-01",
      },
    },
  },
};

const fontFamilyMap: Record<string, string> = {
  inter: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  georgia: "Georgia, serif",
  times: "'Times New Roman', serif",
  helvetica: "Helvetica, Arial, sans-serif",
};

export const renderTemplateSampleHtml = (templateId: string): string => {
  try {
    return renderResumeHtml(buildResumeViewModel(sampleData), {
      templateId,
    });
  } catch {
    return `<html><body><h1>Template "${templateId}" preview unavailable</h1></body></html>`;
  }
};

export const renderTemplateResumeHtml = (
  resume: Resume,
  templateId: string,
  style?: {
    accentColor?: string;
    fontFamily?: string;
    fontSize?: number;
  },
): string => {
  try {
    const data = toTemplateResumeData(resume);
    const viewModel = buildResumeViewModel(data);

    return renderResumeHtml(viewModel, {
      templateId,
      themeConfig: {
        primaryColor: "#111827",
        accentColor: style?.accentColor || "#2563eb",
        fontFamily: fontFamilyMap[String(style?.fontFamily ?? "inter")] || fontFamilyMap.inter,
        fontSize: `${style?.fontSize ?? 12}px`,
      },
    });
  } catch {
    return `<html><body><h1>Template "${templateId}" render unavailable</h1></body></html>`;
  }
};

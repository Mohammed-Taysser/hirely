import type { ResumeTemplateDto } from "@/lib/api/resume-templates.api";
import type { ResumeTemplate } from "@/data/resumeTemplates";

const defaultSectionTypes = ["contact", "summary", "experience", "education", "skills"] as const;

const sectionTypesByTemplateId: Record<string, string[]> = {
  artistic: [
    "contact",
    "summary",
    "skills",
    "experience",
    "projects",
    "education",
    "awards",
    "publications",
  ],
  basic: ["contact", "summary", "experience", "education", "skills", "languages"],
  blueprint: [
    "contact",
    "summary",
    "experience",
    "projects",
    "skills",
    "education",
    "certifications",
    "awards",
  ],
  business: [
    "contact",
    "summary",
    "experience",
    "education",
    "skills",
    "certifications",
    "references",
  ],
  casual: [
    "contact",
    "summary",
    "experience",
    "projects",
    "skills",
    "languages",
    "volunteer",
  ],
  classic: ["contact", "summary", "experience", "education", "skills", "certifications"],
  corporate: [
    "contact",
    "summary",
    "experience",
    "education",
    "skills",
    "certifications",
    "references",
  ],
  crative: [
    "contact",
    "summary",
    "experience",
    "projects",
    "skills",
    "awards",
    "publications",
  ],
  elegant: [
    "contact",
    "summary",
    "experience",
    "education",
    "skills",
    "publications",
    "languages",
  ],
  gradient: [
    "contact",
    "summary",
    "experience",
    "projects",
    "skills",
    "education",
    "certifications",
  ],
  minimalist: ["contact", "summary", "experience", "education", "skills"],
  modern: [
    "contact",
    "summary",
    "experience",
    "projects",
    "skills",
    "education",
    "certifications",
    "languages",
  ],
  nordic: [
    "contact",
    "summary",
    "experience",
    "skills",
    "education",
    "languages",
    "volunteer",
  ],
  professional: [
    "contact",
    "summary",
    "experience",
    "education",
    "skills",
    "certifications",
    "references",
    "awards",
  ],
  retro: [
    "contact",
    "summary",
    "experience",
    "projects",
    "skills",
    "education",
    "awards",
    "courses",
  ],
  technical: [
    "contact",
    "summary",
    "experience",
    "projects",
    "skills",
    "certifications",
    "courses",
    "publications",
  ],
};

const templateMetadataById: Record<
  string,
  {
    family: string;
    layout: "single-column" | "two-column";
    recommendedFor: string[];
  }
> = {
  artistic: {
    family: "Creative",
    layout: "two-column",
    recommendedFor: ["Design", "Marketing"],
  },
  basic: {
    family: "General",
    layout: "single-column",
    recommendedFor: ["Students", "General"],
  },
  blueprint: {
    family: "Technical",
    layout: "two-column",
    recommendedFor: ["Engineering", "Product"],
  },
  business: {
    family: "Business",
    layout: "single-column",
    recommendedFor: ["Operations", "Sales"],
  },
  casual: {
    family: "Modern",
    layout: "two-column",
    recommendedFor: ["Startups", "General"],
  },
  classic: {
    family: "Traditional",
    layout: "single-column",
    recommendedFor: ["General", "Corporate"],
  },
  corporate: {
    family: "Corporate",
    layout: "single-column",
    recommendedFor: ["Finance", "Management"],
  },
  crative: {
    family: "Creative",
    layout: "two-column",
    recommendedFor: ["Design", "Content"],
  },
  elegant: {
    family: "Premium",
    layout: "single-column",
    recommendedFor: ["Leadership", "Consulting"],
  },
  gradient: {
    family: "Modern",
    layout: "two-column",
    recommendedFor: ["Product", "Growth"],
  },
  minimalist: {
    family: "Minimal",
    layout: "single-column",
    recommendedFor: ["General", "Tech"],
  },
  modern: {
    family: "Modern",
    layout: "two-column",
    recommendedFor: ["Tech", "Product"],
  },
  nordic: {
    family: "Minimal",
    layout: "single-column",
    recommendedFor: ["Design", "Engineering"],
  },
  professional: {
    family: "Professional",
    layout: "single-column",
    recommendedFor: ["Corporate", "Operations"],
  },
  retro: {
    family: "Creative",
    layout: "two-column",
    recommendedFor: ["Brand", "Design"],
  },
  technical: {
    family: "Technical",
    layout: "two-column",
    recommendedFor: ["Software", "Data"],
  },
};

const previewThemes = [
  {
    accentColor: "#2563eb",
    headerBg: "bg-gradient-to-r from-blue-600 to-indigo-500",
    headerText: "text-white",
    accentBorder: "border-blue-500",
    bodyBg: "bg-slate-50 dark:bg-slate-900",
    thumbnail: "📘",
  },
  {
    accentColor: "#059669",
    headerBg: "bg-gradient-to-r from-emerald-600 to-teal-500",
    headerText: "text-white",
    accentBorder: "border-emerald-500",
    bodyBg: "bg-emerald-50/50 dark:bg-emerald-950/20",
    thumbnail: "🧩",
  },
  {
    accentColor: "#9333ea",
    headerBg: "bg-gradient-to-r from-purple-600 to-fuchsia-500",
    headerText: "text-white",
    accentBorder: "border-purple-500",
    bodyBg: "bg-purple-50/50 dark:bg-purple-950/20",
    thumbnail: "🧠",
  },
  {
    accentColor: "#f59e0b",
    headerBg: "bg-gradient-to-r from-amber-600 to-orange-500",
    headerText: "text-white",
    accentBorder: "border-amber-500",
    bodyBg: "bg-amber-50/50 dark:bg-amber-950/20",
    thumbnail: "📄",
  },
];

const hashTemplateId = (id: string): number =>
  id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);

const pickTheme = (templateId: string) => {
  const index = hashTemplateId(templateId) % previewThemes.length;
  return previewThemes[index];
};

export const mapTemplateDtoToUiTemplate = (template: ResumeTemplateDto): ResumeTemplate => {
  const theme = pickTheme(template.id);
  const metadata = templateMetadataById[template.id] ?? {
    family: "General",
    layout: "single-column",
    recommendedFor: ["General"],
  };
  const sectionTypes = sectionTypesByTemplateId[template.id] ?? [...defaultSectionTypes];

  return {
    id: template.id,
    name: template.name,
    description: template.description || "Professional resume template",
    version: template.version,
    tier: "free",
    thumbnail: theme.thumbnail,
    accentColor: theme.accentColor,
    previewStyle: {
      headerBg: theme.headerBg,
      headerText: theme.headerText,
      accentBorder: theme.accentBorder,
      bodyBg: theme.bodyBg,
    },
    sections: sectionTypes.map((type) => ({ type, hasContent: false })),
    metadata,
  };
};

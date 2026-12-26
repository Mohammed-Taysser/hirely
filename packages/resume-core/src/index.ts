export type ResumeMeta = {
  title: string;
  language?: string | null;
};

export type SummarySection = {
  type: 'summary';
  content: {
    text: string;
  };
};

export type ExperienceSection = {
  type: 'experience';
  content: {
    company: string;
    role: string;
    startDate?: string | null;
    endDate?: string | null;
  };
};

export type EducationSection = {
  type: 'education';
  content: {
    institution: string;
    degree: string;
    field?: string | null;
    startDate?: string | null;
    endDate?: string | null;
  };
};

export type SkillsSection = {
  type: 'skills';
  content: {
    items: string[];
  };
};

export type ProjectSection = {
  type: 'project';
  content: {
    name: string;
    summary?: string | null;
    startDate?: string | null;
    endDate?: string | null;
  };
};

export type CertificationSection = {
  type: 'certification';
  content: {
    name: string;
    issuer?: string | null;
    date?: string | null;
    expiryDate?: string | null;
    credentialId?: string | null;
  };
};

export type CourseSection = {
  type: 'course';
  content: {
    name: string;
    provider?: string | null;
    completionDate?: string | null;
    skills?: string[] | null;
  };
};

export type LanguageSection = {
  type: 'language';
  content: {
    language: string;
    proficiency?: string | null;
  };
};

export type VolunteerSection = {
  type: 'volunteer';
  content: {
    organization: string;
    role?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    description?: string | null;
    cause?: string | null;
  };
};

export type PublicationSection = {
  type: 'publication';
  content: {
    title: string;
    authors?: string | null;
    publisher?: string | null;
    date?: string | null;
    kind?: string | null;
    url?: string | null;
    doi?: string | null;
    description?: string | null;
  };
};

export type ReferenceSection = {
  type: 'reference';
  content: {
    name: string;
    title?: string | null;
    company?: string | null;
    relationship?: string | null;
    email?: string | null;
    phone?: string | null;
    linkedin?: string | null;
  };
};

export type AwardSection = {
  type: 'award';
  content: {
    title: string;
    issuer?: string | null;
    date?: string | null;
    description?: string | null;
    url?: string | null;
  };
};

export type ResumeSection =
  | SummarySection
  | ExperienceSection
  | EducationSection
  | SkillsSection
  | ProjectSection
  | CertificationSection
  | CourseSection
  | LanguageSection
  | VolunteerSection
  | PublicationSection
  | ReferenceSection
  | AwardSection;

export type ResumeData = {
  meta: ResumeMeta;
  sections: Record<string, ResumeSection>;
};

export type SummaryItemViewModel = {
  type: 'summary';
  text: string;
};

export type ExperienceItemViewModel = {
  type: 'experience';
  company: string;
  role: string;
  startDateLabel?: string;
  endDateLabel?: string;
  isCurrent: boolean;
};

export type EducationItemViewModel = {
  type: 'education';
  institution: string;
  degree: string;
  field?: string | null;
  startDateLabel?: string;
  endDateLabel?: string;
};

export type SkillsItemViewModel = {
  type: 'skills';
  items: string[];
};

export type ProjectItemViewModel = {
  type: 'project';
  name: string;
  summary?: string | null;
  startDateLabel?: string;
  endDateLabel?: string;
  isCurrent: boolean;
};

export type CertificationItemViewModel = {
  type: 'certification';
  name: string;
  issuer?: string | null;
  dateLabel?: string;
  expiryDateLabel?: string;
  credentialId?: string | null;
};

export type CourseItemViewModel = {
  type: 'course';
  name: string;
  provider?: string | null;
  completionDateLabel?: string;
  skills: string[];
};

export type LanguageItemViewModel = {
  type: 'language';
  language: string;
  proficiency?: string | null;
};

export type VolunteerItemViewModel = {
  type: 'volunteer';
  organization: string;
  role?: string | null;
  startDateLabel?: string;
  endDateLabel?: string;
  isCurrent: boolean;
  description?: string | null;
  cause?: string | null;
};

export type PublicationItemViewModel = {
  type: 'publication';
  title: string;
  authors?: string | null;
  publisher?: string | null;
  dateLabel?: string;
  kind?: string | null;
  url?: string | null;
  doi?: string | null;
  description?: string | null;
};

export type ReferenceItemViewModel = {
  type: 'reference';
  name: string;
  title?: string | null;
  company?: string | null;
  relationship?: string | null;
  email?: string | null;
  phone?: string | null;
  linkedin?: string | null;
};

export type AwardItemViewModel = {
  type: 'award';
  title: string;
  issuer?: string | null;
  dateLabel?: string;
  description?: string | null;
  url?: string | null;
};

export type ResumeSectionViewModel =
  | SummaryItemViewModel
  | ExperienceItemViewModel
  | EducationItemViewModel
  | SkillsItemViewModel
  | ProjectItemViewModel
  | CertificationItemViewModel
  | CourseItemViewModel
  | LanguageItemViewModel
  | VolunteerItemViewModel
  | PublicationItemViewModel
  | ReferenceItemViewModel
  | AwardItemViewModel;

export type ResumeViewModel = {
  meta: {
    title: string;
    language?: string | null;
  };
  sections: ResumeSectionViewModel[];
};

export type BuildResumeViewModelOptions = {
  /**
   * Locale used for date formatting. Defaults to 'en'.
   */
  locale?: string;
};

/**
 * Convert raw resume JSON (as stored in the DB) into a normalized
 * view-model structure that templates can consume.
 */
export function buildResumeViewModel(
  data: ResumeData,
  _options: BuildResumeViewModelOptions = {}
): ResumeViewModel {
  const sectionsArray = Object.values(data.sections ?? {}) as ResumeSection[];

  const summaryItems: SummaryItemViewModel[] = [];
  const experienceItems: ExperienceItemViewModel[] = [];
  const educationItems: EducationItemViewModel[] = [];
  const projectItems: ProjectItemViewModel[] = [];
  const skillsByItem = new Set<string>();
  const certificationItems: CertificationItemViewModel[] = [];
  const courseItems: CourseItemViewModel[] = [];
  const languageItems: LanguageItemViewModel[] = [];
  const volunteerItems: VolunteerItemViewModel[] = [];
  const publicationItems: PublicationItemViewModel[] = [];
  const referenceItems: ReferenceItemViewModel[] = [];
  const awardItems: AwardItemViewModel[] = [];

  const formatYearMonth = (value?: Date) => {
    if (!value) return undefined;
    // YYYY-MM is stable and independent of locale
    const year = value.getUTCFullYear();
    const month = `${value.getUTCMonth() + 1}`.padStart(2, '0');
    return `${year}-${month}`;
  };

  for (const section of sectionsArray) {
    if (section.type === 'summary') {
      summaryItems.push({
        type: 'summary',
        text: section.content.text,
      });
    } else if (section.type === 'experience') {
      const { company, role, startDate, endDate } = section.content;

      const parsedStart = startDate ? new Date(startDate) : undefined;
      const parsedEnd = endDate ? new Date(endDate) : undefined;

      const isCurrent = !!parsedStart && !parsedEnd;

      experienceItems.push({
        type: 'experience',
        company,
        role,
        startDateLabel: parsedStart ? formatYearMonth(parsedStart) : undefined,
        endDateLabel: parsedEnd ? formatYearMonth(parsedEnd) : isCurrent ? 'Present' : undefined,
        isCurrent,
      });
    } else if (section.type === 'education') {
      const { institution, degree, field, startDate, endDate } = section.content;

      if (!institution?.trim() || !degree?.trim()) {
        continue;
      }

      const parsedStart = startDate ? new Date(startDate) : undefined;
      const parsedEnd = endDate ? new Date(endDate) : undefined;

      educationItems.push({
        type: 'education',
        institution: institution.trim(),
        degree: degree.trim(),
        field: field?.trim() || null,
        startDateLabel: parsedStart ? formatYearMonth(parsedStart) : undefined,
        endDateLabel: parsedEnd ? formatYearMonth(parsedEnd) : undefined,
      });
    } else if (section.type === 'skills') {
      const rawItems = Array.isArray(section.content.items) ? section.content.items : [];
      for (const item of rawItems) {
        if (typeof item !== 'string') continue;
        const normalized = item.trim();
        if (normalized.length > 0) {
          skillsByItem.add(normalized);
        }
      }
    } else if (section.type === 'project') {
      const { name, summary, startDate, endDate } = section.content;
      if (!name?.trim()) {
        continue;
      }

      const parsedStart = startDate ? new Date(startDate) : undefined;
      const parsedEnd = endDate ? new Date(endDate) : undefined;
      const isCurrent = !!parsedStart && !parsedEnd;

      projectItems.push({
        type: 'project',
        name: name.trim(),
        summary: summary?.trim() || null,
        startDateLabel: parsedStart ? formatYearMonth(parsedStart) : undefined,
        endDateLabel: parsedEnd ? formatYearMonth(parsedEnd) : isCurrent ? 'Present' : undefined,
        isCurrent,
      });
    } else if (section.type === 'certification') {
      const { name, issuer, date, expiryDate, credentialId } = section.content;
      if (!name?.trim()) {
        continue;
      }

      const parsedDate = date ? new Date(date) : undefined;
      const parsedExpiry = expiryDate ? new Date(expiryDate) : undefined;

      certificationItems.push({
        type: 'certification',
        name: name.trim(),
        issuer: issuer?.trim() || null,
        dateLabel: parsedDate ? formatYearMonth(parsedDate) : undefined,
        expiryDateLabel: parsedExpiry ? formatYearMonth(parsedExpiry) : undefined,
        credentialId: credentialId?.trim() || null,
      });
    } else if (section.type === 'course') {
      const { name, provider, completionDate, skills } = section.content;
      if (!name?.trim()) {
        continue;
      }

      const parsedCompletion = completionDate ? new Date(completionDate) : undefined;
      const normalizedSkills = Array.isArray(skills)
        ? skills
            .filter((item) => typeof item === 'string')
            .map((item) => item.trim())
            .filter((item) => item.length > 0)
        : [];

      courseItems.push({
        type: 'course',
        name: name.trim(),
        provider: provider?.trim() || null,
        completionDateLabel: parsedCompletion ? formatYearMonth(parsedCompletion) : undefined,
        skills: normalizedSkills,
      });
    } else if (section.type === 'language') {
      const { language, proficiency } = section.content;
      if (!language?.trim()) {
        continue;
      }

      languageItems.push({
        type: 'language',
        language: language.trim(),
        proficiency: proficiency?.trim() || null,
      });
    } else if (section.type === 'volunteer') {
      const { organization, role, startDate, endDate, description, cause } = section.content;
      if (!organization?.trim()) {
        continue;
      }

      const parsedStart = startDate ? new Date(startDate) : undefined;
      const parsedEnd = endDate ? new Date(endDate) : undefined;
      const isCurrent = !!parsedStart && !parsedEnd;

      volunteerItems.push({
        type: 'volunteer',
        organization: organization.trim(),
        role: role?.trim() || null,
        startDateLabel: parsedStart ? formatYearMonth(parsedStart) : undefined,
        endDateLabel: parsedEnd ? formatYearMonth(parsedEnd) : isCurrent ? 'Present' : undefined,
        isCurrent,
        description: description?.trim() || null,
        cause: cause?.trim() || null,
      });
    } else if (section.type === 'publication') {
      const { title, authors, publisher, date, kind, url, doi, description } = section.content;
      if (!title?.trim()) {
        continue;
      }

      const parsedDate = date ? new Date(date) : undefined;

      publicationItems.push({
        type: 'publication',
        title: title.trim(),
        authors: authors?.trim() || null,
        publisher: publisher?.trim() || null,
        dateLabel: parsedDate ? formatYearMonth(parsedDate) : undefined,
        kind: kind?.trim() || null,
        url: url?.trim() || null,
        doi: doi?.trim() || null,
        description: description?.trim() || null,
      });
    } else if (section.type === 'reference') {
      const { name, title, company, relationship, email, phone, linkedin } = section.content;
      if (!name?.trim()) {
        continue;
      }

      referenceItems.push({
        type: 'reference',
        name: name.trim(),
        title: title?.trim() || null,
        company: company?.trim() || null,
        relationship: relationship?.trim() || null,
        email: email?.trim() || null,
        phone: phone?.trim() || null,
        linkedin: linkedin?.trim() || null,
      });
    } else if (section.type === 'award') {
      const { title, issuer, date, description, url } = section.content;
      if (!title?.trim()) {
        continue;
      }

      const parsedDate = date ? new Date(date) : undefined;

      awardItems.push({
        type: 'award',
        title: title.trim(),
        issuer: issuer?.trim() || null,
        dateLabel: parsedDate ? formatYearMonth(parsedDate) : undefined,
        description: description?.trim() || null,
        url: url?.trim() || null,
      });
    }
  }

  // Sort experiences by start date descending when available
  experienceItems.sort((a, b) => {
    const aKey = a.startDateLabel ?? '';
    const bKey = b.startDateLabel ?? '';
    if (aKey === bKey) return 0;
    return aKey > bKey ? -1 : 1;
  });

  educationItems.sort((a, b) => {
    const aKey = a.endDateLabel ?? a.startDateLabel ?? '';
    const bKey = b.endDateLabel ?? b.startDateLabel ?? '';
    if (aKey === bKey) return 0;
    return aKey > bKey ? -1 : 1;
  });

  projectItems.sort((a, b) => {
    const aKey = a.startDateLabel ?? '';
    const bKey = b.startDateLabel ?? '';
    if (aKey === bKey) return 0;
    return aKey > bKey ? -1 : 1;
  });

  certificationItems.sort((a, b) => {
    const aKey = a.dateLabel ?? '';
    const bKey = b.dateLabel ?? '';
    if (aKey === bKey) return 0;
    return aKey > bKey ? -1 : 1;
  });

  courseItems.sort((a, b) => {
    const aKey = a.completionDateLabel ?? '';
    const bKey = b.completionDateLabel ?? '';
    if (aKey === bKey) return 0;
    return aKey > bKey ? -1 : 1;
  });

  volunteerItems.sort((a, b) => {
    const aKey = a.startDateLabel ?? '';
    const bKey = b.startDateLabel ?? '';
    if (aKey === bKey) return 0;
    return aKey > bKey ? -1 : 1;
  });

  publicationItems.sort((a, b) => {
    const aKey = a.dateLabel ?? '';
    const bKey = b.dateLabel ?? '';
    if (aKey === bKey) return 0;
    return aKey > bKey ? -1 : 1;
  });

  awardItems.sort((a, b) => {
    const aKey = a.dateLabel ?? '';
    const bKey = b.dateLabel ?? '';
    if (aKey === bKey) return 0;
    return aKey > bKey ? -1 : 1;
  });

  const skillsItem: SkillsItemViewModel[] =
    skillsByItem.size > 0
      ? [
          {
            type: 'skills',
            items: [...skillsByItem],
          },
        ]
      : [];

  return {
    meta: {
      title: data.meta.title,
      language: data.meta.language ?? null,
    },
    sections: [
      ...summaryItems,
      ...experienceItems,
      ...educationItems,
      ...projectItems,
      ...skillsItem,
      ...certificationItems,
      ...courseItems,
      ...languageItems,
      ...volunteerItems,
      ...publicationItems,
      ...referenceItems,
      ...awardItems,
    ],
  };
}

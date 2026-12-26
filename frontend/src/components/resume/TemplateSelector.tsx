import { useMemo } from "react";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ResumeTemplate } from "@/data/resumeTemplates";
import { ApiError } from "@/lib/api/http";
import { templatesApi } from "@/lib/api/templates.api";
import { mapTemplateDtoToUiTemplate } from "@/lib/templates/template-presenter";
import { renderTemplateSampleHtml } from "@/lib/templates/template-runtime";
import { useQuery } from "@tanstack/react-query";
import { Check, FileText, Loader2 } from "lucide-react";

interface TemplateSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTemplate: (template: ResumeTemplate) => void;
  currentTier?: "free" | "pro" | "premium";
}

const coreSectionTypes = new Set(["contact", "summary", "experience", "education", "skills"]);

const sectionLabelByType: Record<string, string> = {
  contact: "Contact",
  summary: "Summary",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  courses: "Courses",
  languages: "Languages",
  volunteer: "Volunteer",
  publications: "Publications",
  references: "References",
  awards: "Awards",
};

const getSectionLabel = (type: string): string => sectionLabelByType[type] ?? type;

export function TemplateSelector({ open, onOpenChange, onSelectTemplate }: TemplateSelectorProps) {
  const templatesQuery = useQuery({
    queryKey: ["resume-templates-selector"],
    queryFn: async () => {
      const templates = await templatesApi.listTemplates();
      return templates.filter((template) => !template.isDeprecated).map(mapTemplateDtoToUiTemplate);
    },
    enabled: open,
  });

  const templates = useMemo(() => templatesQuery.data ?? [], [templatesQuery.data]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Choose a Template</DialogTitle>
          <p className="text-muted-foreground">
            Select a backend-supported template. You can customize sections and style after applying.
          </p>
        </DialogHeader>

        {templatesQuery.isLoading && (
          <div className="min-h-[30vh] flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {templatesQuery.isError && (
          <div className="space-y-4">
            <p className="text-sm text-destructive">
              {templatesQuery.error instanceof ApiError
                ? templatesQuery.error.message
                : "Failed to load templates"}
            </p>
            <Button variant="outline" onClick={() => templatesQuery.refetch()}>
              Retry
            </Button>
          </div>
        )}

        {!templatesQuery.isLoading && !templatesQuery.isError && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto py-2 pr-1">
            {templates.map((template) => (
              (() => {
                const coreSections = template.sections.filter((section) =>
                  coreSectionTypes.has(section.type),
                );
                const additionalSections = template.sections.filter(
                  (section) => !coreSectionTypes.has(section.type),
                );

                return (
                  <Card
                    key={template.id}
                    className="cursor-pointer hover:border-primary/40 transition-colors"
                    onClick={() => {
                      onSelectTemplate(template);
                      onOpenChange(false);
                    }}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <span>{template.thumbnail}</span>
                          {template.name}
                        </CardTitle>
                        <Badge variant="secondary">{template.tier.toUpperCase()}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="rounded-md border border-border overflow-hidden bg-white">
                        <iframe
                          title={`${template.name} preview`}
                          srcDoc={renderTemplateSampleHtml(template.id)}
                          sandbox=""
                          className="w-[180%] h-[220px] origin-top-left scale-[0.56] pointer-events-none"
                        />
                      </div>
                      <p className="text-sm text-muted-foreground">{template.description}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline" className="text-[11px] h-5 px-1.5">
                          {template.id}
                        </Badge>
                        {template.version && (
                          <Badge variant="outline" className="text-[11px] h-5 px-1.5">
                            v{template.version}
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-[11px] h-5 px-1.5">
                          {template.sections.length} sections
                        </Badge>
                        <Badge variant="outline" className="text-[11px] h-5 px-1.5">
                          {coreSections.length} core
                        </Badge>
                        <Badge variant="outline" className="text-[11px] h-5 px-1.5">
                          {additionalSections.length} additional
                        </Badge>
                        {template.metadata?.layout && (
                          <Badge variant="outline" className="text-[11px] h-5 px-1.5">
                            {template.metadata.layout}
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {template.sections.slice(0, 8).map((section) => (
                          <Badge
                            key={`${template.id}-${section.type}`}
                            variant={coreSectionTypes.has(section.type) ? "secondary" : "outline"}
                            className="text-[11px]"
                          >
                            {getSectionLabel(section.type)}
                          </Badge>
                        ))}
                        {template.sections.length > 8 && (
                          <Badge variant="secondary" className="text-[11px]">
                            +{template.sections.length - 8}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          {template.metadata?.recommendedFor?.join(" • ") ?? "General use"}
                        </span>
                        <Button size="sm" className="h-8">
                          <Check className="h-3.5 w-3.5 mr-1.5" />
                          Use Template
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })()
            ))}
            {templates.length === 0 && (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                <FileText className="h-10 w-10 mx-auto mb-2" />
                No templates available.
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
